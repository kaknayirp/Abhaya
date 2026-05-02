'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FolderLock, Video, Mic, Lock, Unlock, Trash2, 
  Download, Calendar, Clock, HardDrive, 
  ShieldCheck, FileAudio, FileVideo, Square, Play, Pause,
  SwitchCamera
} from 'lucide-react'
import { useAppStore, Recording } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

function RecordingCard({ recording, index }: { recording: Recording; index: number }) {
  const { deleteRecording } = useAppStore()
  const [isLocked, setIsLocked] = useState(recording.isLocked)
  const [isPlaying, setIsPlaying] = useState(false)
  const mediaRef = useRef<HTMLAudioElement | HTMLVideoElement | null>(null)

  const handlePlayPause = () => {
    if (!recording.blobUrl) return
    
    if (isPlaying) {
      mediaRef.current?.pause()
      setIsPlaying(false)
    } else {
      mediaRef.current?.play()
      setIsPlaying(true)
    }
  }

  const handleDownload = () => {
    if (!recording.blobUrl) return
    const a = document.createElement('a')
    a.href = recording.blobUrl
    a.download = `${recording.type}-${recording.timestamp.replace(/[:/\s]/g, '-')}.${recording.type === 'audio' ? 'webm' : 'webm'}`
    a.click()
  }

  const handleDelete = () => {
    if (isLocked) return
    if (recording.blobUrl) {
      URL.revokeObjectURL(recording.blobUrl)
    }
    deleteRecording(recording.id)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "glass rounded-2xl p-4 transition-all",
        isLocked && "border-primary/30"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "p-3 rounded-xl",
          recording.type === 'audio' ? "bg-primary/10" : "bg-accent/10"
        )}>
          {recording.type === 'audio' ? (
            <FileAudio className="w-6 h-6 text-primary" />
          ) : (
            <FileVideo className="w-6 h-6 text-accent" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-medium capitalize">{recording.type} Recording</h4>
            <button
              onClick={() => setIsLocked(!isLocked)}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                isLocked 
                  ? "bg-primary/10 text-primary" 
                  : "bg-muted text-muted-foreground"
              )}
              aria-label={isLocked ? "Unlock recording" : "Lock recording"}
            >
              {isLocked ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Unlock className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {recording.timestamp.split(' ')[0]}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {recording.duration}
            </span>
            <span className="flex items-center gap-1">
              <HardDrive className="w-3 h-3" />
              {recording.size}
            </span>
          </div>

          {/* Hidden media element for playback */}
          {recording.blobUrl && (
            recording.type === 'audio' ? (
              <audio 
                ref={mediaRef as React.RefObject<HTMLAudioElement>}
                src={recording.blobUrl}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
            ) : (
              <video 
                ref={mediaRef as React.RefObject<HTMLVideoElement>}
                src={recording.blobUrl}
                onEnded={() => setIsPlaying(false)}
                className="w-full rounded-lg mb-3 max-h-32 object-cover"
                controls={false}
              />
            )
          )}

          <div className="flex items-center gap-2">
            {recording.blobUrl && (
              <Button
                variant="secondary"
                size="sm"
                className="h-9"
                onClick={handlePlayPause}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 mr-1" />
                ) : (
                  <Play className="w-4 h-4 mr-1" />
                )}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 h-9"
              onClick={handleDownload}
              disabled={!recording.blobUrl}
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleDelete}
              disabled={isLocked}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function EvidenceScreen() {
  const { recordings, isRecording, startRecording, stopRecording, addRecording } = useAppStore()
  const [autoEncrypt, setAutoEncrypt] = useState(true)
  const [activeRecordingType, setActiveRecordingType] = useState<'audio' | 'video' | null>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current)
      }
    }
  }, [])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleStartRecording = async (type: 'audio' | 'video', cameraFacing?: 'user' | 'environment') => {
    try {
      const currentFacing = cameraFacing || facingMode
      const constraints: MediaStreamConstraints = type === 'audio' 
        ? { audio: true }
        : { audio: true, video: { facingMode: currentFacing } }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: type === 'audio' ? 'audio/webm' : 'video/webm'
      })
      
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { 
          type: type === 'audio' ? 'audio/webm' : 'video/webm' 
        })
        const blobUrl = URL.createObjectURL(blob)
        
        const duration = Math.floor((Date.now() - startTimeRef.current) / 1000)
        
        const newRecording: Recording = {
          id: Date.now().toString(),
          type,
          timestamp: new Date().toLocaleString(),
          duration: formatDuration(duration),
          size: formatFileSize(blob.size),
          isLocked: false,
          blobUrl
        }
        
        addRecording(newRecording)
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      
      mediaRecorder.start(1000) // Collect data every second
      startTimeRef.current = Date.now()
      setActiveRecordingType(type)
      startRecording()
      setRecordingDuration(0)
      
      // Show video preview for video recording
      if (type === 'video' && videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream
        videoPreviewRef.current.play()
      }
      
      // Update duration display
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration(Math.floor((Date.now() - startTimeRef.current) / 1000))
      }, 1000)
      
    } catch (error) {
      console.error('Error starting recording:', error)
      alert(`Could not start ${type} recording. Please check permissions.`)
    }
  }

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current)
      durationIntervalRef.current = null
    }
    
    // Clear video preview
    if (videoPreviewRef.current) {
      videoPreviewRef.current.srcObject = null
    }
    
    setActiveRecordingType(null)
    stopRecording()
    setRecordingDuration(0)
  }

  const handleFlipCamera = async () => {
    if (activeRecordingType !== 'video') return
    
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(newFacingMode)
    
    // Stop current stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }
    
    // Stop current recording temporarily
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    
    // Restart with new camera
    await handleStartRecording('video', newFacingMode)
  }

  const totalSize = recordings.reduce((acc, r) => {
    const match = r.size.match(/(\d+\.?\d*)\s*(B|KB|MB)/)
    if (!match) return acc
    const value = parseFloat(match[1])
    const unit = match[2]
    if (unit === 'B') return acc + value
    if (unit === 'KB') return acc + value * 1024
    return acc + value * 1024 * 1024
  }, 0)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col gap-6 px-4 pb-24"
    >
      {/* Header */}
      <div className="flex items-center gap-3 pt-4">
        <div className="p-3 rounded-xl bg-primary/10">
          <FolderLock className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Evidence Locker</h2>
          <p className="text-sm text-muted-foreground">Secure recordings storage</p>
        </div>
      </div>

      {/* Quick Record */}
      <motion.div
        className="glass rounded-2xl p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="font-semibold mb-4">Quick Record</h3>
        
        {isRecording && activeRecordingType ? (
          <div className="flex flex-col items-center gap-4 py-4">
            {/* Video Preview */}
            {activeRecordingType === 'video' && (
              <div className="relative w-full max-w-sm rounded-xl overflow-hidden bg-black">
                <video
                  ref={videoPreviewRef}
                  muted
                  playsInline
                  className="w-full h-40 object-cover"
                  style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
                />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleFlipCamera}
                  className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-white"
                >
                  <SwitchCamera className="w-5 h-5" />
                </motion.button>
              </div>
            )}
            
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-destructive animate-pulse" />
              <span className="text-lg font-mono font-bold">{formatDuration(recordingDuration)}</span>
            </div>
            <p className="text-sm text-muted-foreground capitalize">
              Recording {activeRecordingType}...
              {activeRecordingType === 'video' && ` (${facingMode === 'user' ? 'Front' : 'Back'} camera)`}
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleStopRecording}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-destructive text-destructive-foreground font-medium"
            >
              <Square className="w-5 h-5" />
              Stop Recording
            </motion.button>
          </div>
        ) : (
          <div className="flex gap-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStartRecording('audio')}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-all"
            >
              <Mic className="w-5 h-5" />
              Audio
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStartRecording('video')}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-accent/10 text-accent font-medium hover:bg-accent/20 transition-all"
            >
              <Video className="w-5 h-5" />
              Video
            </motion.button>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm">Auto-encrypt recordings</span>
          </div>
          <Switch
            checked={autoEncrypt}
            onCheckedChange={setAutoEncrypt}
            aria-label="Toggle auto-encryption"
          />
        </div>
      </motion.div>

      {/* Storage Info */}
      <motion.div
        className="glass rounded-2xl p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium">Storage Used</span>
          <span className="text-sm text-muted-foreground">
            {formatFileSize(totalSize)} / 500 MB
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((totalSize / (500 * 1024 * 1024)) * 100, 100)}%` }}
            transition={{ delay: 0.3, duration: 0.5 }}
          />
        </div>
      </motion.div>

      {/* Recordings List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Recent Recordings</h3>
          <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted">
            {recordings.length} files
          </span>
        </div>

        {recordings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-muted-foreground"
          >
            <FolderLock className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">No recordings yet</p>
            <p className="text-xs mt-1">Tap Audio or Video above to start</p>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence>
              {recordings.map((recording, index) => (
                <RecordingCard key={recording.id} recording={recording} index={index} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  )
}
