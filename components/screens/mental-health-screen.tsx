'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Brain, Phone, Heart, Smile, Frown, Meh, 
  Sun, Moon, Wind, Headphones, BookOpen,
  MessageCircle, Play, Pause,
  ChevronRight, Sparkles, X, ArrowLeft, Volume2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'

interface MoodOption {
  id: string
  icon: typeof Smile
  label: string
  color: string
}

const moods: MoodOption[] = [
  { id: 'great', icon: Sparkles, label: 'Great', color: 'bg-success/20 text-success border-success/30' },
  { id: 'good', icon: Smile, label: 'Good', color: 'bg-primary/20 text-primary border-primary/30' },
  { id: 'okay', icon: Meh, label: 'Okay', color: 'bg-warning/20 text-warning border-warning/30' },
  { id: 'low', icon: Frown, label: 'Low', color: 'bg-destructive/20 text-destructive border-destructive/30' },
]

interface BreathingExercise {
  id: string
  name: string
  description: string
  inhale: number
  hold: number
  exhale: number
}

const breathingExercises: BreathingExercise[] = [
  { id: '1', name: '4-7-8 Relaxing', description: 'Calms anxiety', inhale: 4, hold: 7, exhale: 8 },
  { id: '2', name: 'Box Breathing', description: 'Reduces stress', inhale: 4, hold: 4, exhale: 4 },
  { id: '3', name: 'Quick Calm', description: 'Instant relief', inhale: 3, hold: 3, exhale: 6 },
]

const helplines = [
  { name: 'iCall', phone: '9152987821', description: 'Psychosocial helpline' },
  { name: 'Vandrevala Foundation', phone: '1860-2662-345', description: '24/7 mental health support' },
  { name: 'NIMHANS', phone: '080-46110007', description: 'Mental health support' },
]

const affirmations = [
  'I am worthy of love and respect.',
  'I am stronger than my challenges.',
  'My feelings are valid.',
  'I deserve peace and happiness.',
  'I am capable of handling whatever comes my way.',
  'It is okay to ask for help.',
  'I am not defined by my struggles.',
  'Every day is a new beginning.',
]

const calmingSounds = [
  { id: 'rain', name: 'Rain', frequency: 'natural', duration: '5 min' },
  { id: 'ocean', name: 'Ocean Waves', frequency: 'natural', duration: '5 min' },
  { id: 'forest', name: 'Forest Birds', frequency: 'natural', duration: '5 min' },
  { id: 'meditation', name: 'Meditation Bell', frequency: '528hz', duration: '3 min' },
]

const journalPrompts = [
  'What am I grateful for today?',
  'What made me smile recently?',
  'What are three things I love about myself?',
  'What challenge did I overcome this week?',
  'What brings me peace?',
  'What do I need to forgive myself for?',
  'What are my hopes for tomorrow?',
  'What boundaries do I need to set?',
]

const sleepStories = [
  { id: '1', title: 'Peaceful Garden', duration: '10 min', description: 'A calming walk through a serene garden' },
  { id: '2', title: 'Mountain Retreat', duration: '15 min', description: 'A peaceful journey to a mountain cabin' },
  { id: '3', title: 'Ocean Sunset', duration: '12 min', description: 'Watch the sun set over calm waters' },
  { id: '4', title: 'Forest Path', duration: '8 min', description: 'A gentle stroll through ancient woods' },
]

const motivationalQuotes = {
  great: [
    'Keep this energy going! You are amazing.',
    'Your positive vibes are contagious. Spread them!',
    'This is your moment. Own it!',
    'You are capable of great things. Keep shining!',
    'Your potential is limitless. Believe in yourself!',
  ],
  good: [
    'You are on the right path. Keep going!',
    'Small steps lead to big achievements. You got this!',
    'Be proud of yourself. You are doing great!',
    'Your efforts are making a difference.',
    'Trust yourself. You know what you are doing.',
  ],
  okay: [
    'It is okay to have off days. You will bounce back.',
    'Progress, not perfection. Keep moving forward.',
    'You are stronger than you think.',
    'Take it one step at a time. You can handle this.',
    'This feeling will pass. Be kind to yourself.',
  ],
  low: [
    'It is okay to not be okay. Reach out for support.',
    'You have overcome difficult times before. You can do it again.',
    'Your value is not determined by how you feel today.',
    'This is temporary. Better days are coming.',
    'You are worthy of love and care, even on tough days.',
  ],
}

function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [showNote, setShowNote] = useState(false)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [quote, setQuote] = useState<string | null>(null)

  const handleMoodClick = (moodId: string) => {
    setSelectedMood(moodId)
    setShowNote(true)
    // Show random motivational quote based on mood
    const quotes = motivationalQuotes[moodId as keyof typeof motivationalQuotes]
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)]
    setQuote(randomQuote)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      setShowNote(false)
      setNote('')
      setSelectedMood(null)
      setQuote(null)
    }, 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-4"
    >
      <h3 className="font-semibold mb-2">How are you feeling today?</h3>
      <p className="text-sm text-muted-foreground mb-4">Tracking your mood helps understand patterns</p>
      
      <div className="flex gap-3">
        {moods.map((mood) => {
          const Icon = mood.icon
          const isSelected = selectedMood === mood.id
          
          return (
            <motion.button
              key={mood.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleMoodClick(mood.id)}
              className={cn(
                "flex-1 flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                isSelected ? mood.color : "border-transparent bg-muted/50 hover:bg-muted"
              )}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-medium">{mood.label}</span>
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence>
        {quote && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 rounded-xl bg-primary/10 border border-primary/30"
          >
            <p className="text-sm text-foreground italic">
              &ldquo;{quote}&rdquo;
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showNote && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4"
          >
            <textarea
              placeholder="Want to add a note about how you feel? (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-3 rounded-xl bg-muted text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              rows={3}
            />
            <Button size="sm" className="mt-2" onClick={handleSave}>
              {saved ? 'Saved!' : 'Save Entry'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function BreathingWidget() {
  const [isActive, setIsActive] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState<BreathingExercise>(breathingExercises[0])
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale')
  const [count, setCount] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const startBreathing = () => {
    setIsActive(true)
    setPhase('inhale')
    setCount(selectedExercise.inhale)
    runCycle()
  }

  const runCycle = () => {
    let currentPhase: 'inhale' | 'hold' | 'exhale' = 'inhale'
    let counter = selectedExercise.inhale
    
    setCount(counter)
    setPhase(currentPhase)

    intervalRef.current = setInterval(() => {
      counter--
      setCount(counter)

      if (counter === 0) {
        if (currentPhase === 'inhale') {
          currentPhase = 'hold'
          counter = selectedExercise.hold
          setPhase(currentPhase)
          setCount(counter)
        } else if (currentPhase === 'hold') {
          currentPhase = 'exhale'
          counter = selectedExercise.exhale
          setPhase(currentPhase)
          setCount(counter)
        } else {
          currentPhase = 'inhale'
          counter = selectedExercise.inhale
          setPhase(currentPhase)
          setCount(counter)
        }
      }
    }, 1000)
  }

  const stopBreathing = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    setIsActive(false)
    setPhase('inhale')
    setCount(0)
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass rounded-2xl p-4"
    >
      <div className="flex items-center gap-2 mb-4">
        <Wind className="w-5 h-5 text-primary" />
        <h3 className="font-semibold">Breathing Exercises</h3>
      </div>

      {/* Exercise Selection */}
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {breathingExercises.map((exercise) => (
          <button
            key={exercise.id}
            onClick={() => {
              if (!isActive) setSelectedExercise(exercise)
            }}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-all",
              selectedExercise.id === exercise.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            {exercise.name}
          </button>
        ))}
      </div>

      {/* Breathing Animation */}
      <div className="flex flex-col items-center py-6">
        <motion.div
          animate={isActive ? {
            scale: phase === 'inhale' ? [1, 1.3] : phase === 'exhale' ? [1.3, 1] : 1.3,
          } : { scale: 1 }}
          transition={{
            duration: phase === 'inhale' ? selectedExercise.inhale : 
                      phase === 'exhale' ? selectedExercise.exhale : 0,
            ease: 'easeInOut'
          }}
          className={cn(
            "w-32 h-32 rounded-full flex items-center justify-center",
            isActive 
              ? phase === 'inhale' 
                ? "bg-primary/20" 
                : phase === 'hold' 
                  ? "bg-warning/20" 
                  : "bg-success/20"
              : "bg-muted"
          )}
        >
          <div className="text-center">
            {isActive ? (
              <>
                <span className="text-3xl font-bold">{count}</span>
                <p className="text-sm text-muted-foreground capitalize">{phase}</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Tap to start</p>
            )}
          </div>
        </motion.div>

        <Button
          variant={isActive ? "secondary" : "default"}
          size="lg"
          className="mt-6 gap-2"
          onClick={isActive ? stopBreathing : startBreathing}
        >
          {isActive ? (
            <>
              <Pause className="w-4 h-4" />
              Stop
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Start Breathing
            </>
          )}
        </Button>
      </div>
    </motion.div>
  )
}

function AffirmationCard() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  // Auto-animate affirmations every 5 seconds
  useEffect(() => {
    if (isPaused) return
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % affirmations.length)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [isPaused])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sun className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-primary">Daily Affirmation</span>
        </div>
        {/* Progress dots */}
        <div className="flex gap-1">
          {affirmations.map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-colors",
                i === currentIndex ? "bg-primary" : "bg-primary/20"
              )}
            />
          ))}
        </div>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.p
          key={currentIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-lg font-medium text-foreground mb-2"
        >
          &ldquo;{affirmations[currentIndex]}&rdquo;
        </motion.p>
      </AnimatePresence>

      <p className="text-xs text-muted-foreground">
        {isPaused ? 'Paused - release to continue' : 'Auto-advancing every 5s'}
      </p>
    </motion.div>
  )
}

// Calming Music Player Modal with Web Audio API
function CalmingMusicModal({ onClose }: { onClose: () => void }) {
  const [playing, setPlaying] = useState<string | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodeRef = useRef<AudioBufferSourceNode | OscillatorNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)

  // Sound configurations for different ambient sounds
  const soundConfigs: Record<string, { frequencies: number[], type: OscillatorType }> = {
    rain: { frequencies: [100, 150, 200, 250], type: 'sawtooth' },
    ocean: { frequencies: [60, 80, 100, 120], type: 'sine' },
    forest: { frequencies: [400, 500, 600, 800], type: 'triangle' },
    meditation: { frequencies: [528], type: 'sine' }, // 528Hz healing frequency
  }

  const playSound = (soundId: string) => {
    // Stop current sound if playing
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop()
      } catch {
        // Already stopped
      }
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }

    if (playing === soundId) {
      setPlaying(null)
      return
    }

    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const audioContext = new AudioContextClass()
      audioContextRef.current = audioContext

      const gainNode = audioContext.createGain()
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime)
      gainNode.connect(audioContext.destination)
      gainNodeRef.current = gainNode

      const config = soundConfigs[soundId]
      
      if (soundId === 'meditation') {
        // Single pure tone for meditation
        const oscillator = audioContext.createOscillator()
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(528, audioContext.currentTime)
        oscillator.connect(gainNode)
        oscillator.start()
        sourceNodeRef.current = oscillator
      } else {
        // Create noise-based ambient sound
        const bufferSize = 2 * audioContext.sampleRate
        const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
        const output = noiseBuffer.getChannelData(0)
        
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1
        }
        
        const whiteNoise = audioContext.createBufferSource()
        whiteNoise.buffer = noiseBuffer
        whiteNoise.loop = true
        
        // Apply filter based on sound type
        const filter = audioContext.createBiquadFilter()
        if (soundId === 'rain') {
          filter.type = 'highpass'
          filter.frequency.setValueAtTime(1000, audioContext.currentTime)
        } else if (soundId === 'ocean') {
          filter.type = 'lowpass'
          filter.frequency.setValueAtTime(400, audioContext.currentTime)
          // Add LFO for wave effect
          const lfo = audioContext.createOscillator()
          const lfoGain = audioContext.createGain()
          lfo.frequency.setValueAtTime(0.1, audioContext.currentTime)
          lfoGain.gain.setValueAtTime(100, audioContext.currentTime)
          lfo.connect(lfoGain)
          lfoGain.connect(filter.frequency)
          lfo.start()
        } else if (soundId === 'forest') {
          filter.type = 'bandpass'
          filter.frequency.setValueAtTime(2000, audioContext.currentTime)
          filter.Q.setValueAtTime(0.5, audioContext.currentTime)
        }
        
        whiteNoise.connect(filter)
        filter.connect(gainNode)
        whiteNoise.start()
        sourceNodeRef.current = whiteNoise
      }
      
      setPlaying(soundId)
    } catch (error) {
      console.error('Error playing sound:', error)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.stop()
        } catch {
          // Already stopped
        }
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  const handleClose = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop()
      } catch {
        // Already stopped
      }
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
    }
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto"
    >
      <div className="px-4 py-6">
        <button
          onClick={handleClose}
          className="flex items-center gap-2 text-muted-foreground mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-primary/10">
            <Headphones className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Calming Sounds</h2>
            <p className="text-sm text-muted-foreground">Relax and unwind</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {calmingSounds.map((sound) => (
            <motion.button
              key={sound.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => playSound(sound.id)}
              className={cn(
                "flex items-center gap-4 p-4 rounded-2xl transition-all w-full text-left",
                playing === sound.id ? "bg-primary text-primary-foreground" : "glass"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                playing === sound.id ? "bg-primary-foreground/20" : "bg-primary/10"
              )}>
                {playing === sound.id ? (
                  <Pause className={cn("w-6 h-6", playing === sound.id ? "text-primary-foreground" : "text-primary")} />
                ) : (
                  <Play className={cn("w-6 h-6", "text-primary")} />
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">{sound.name}</h4>
                <p className={cn("text-sm", playing === sound.id ? "text-primary-foreground/70" : "text-muted-foreground")}>
                  {sound.frequency} - {sound.duration}
                </p>
              </div>
              {playing === sound.id && (
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ scaleY: [1, 2, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                      className="w-1 h-4 bg-primary-foreground/50 rounded-full"
                    />
                  ))}
                </div>
              )}
            </motion.button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Tap a sound to play. Tap again to stop. Close to stop all sounds.
        </p>
      </div>
    </motion.div>
  )
}

// Guided Journal Modal
function GuidedJournalModal({ onClose }: { onClose: () => void }) {
  const [currentPrompt, setCurrentPrompt] = useState(0)
  const [entry, setEntry] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (entry.trim()) {
      setSaved(true)
      setTimeout(() => {
        setSaved(false)
        setEntry('')
        setCurrentPrompt((prev) => (prev + 1) % journalPrompts.length)
      }, 2000)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto"
    >
      <div className="px-4 py-6">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-muted-foreground mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-accent/10">
            <BookOpen className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Guided Journal</h2>
            <p className="text-sm text-muted-foreground">Express your thoughts</p>
          </div>
        </div>

        <motion.div
          key={currentPrompt}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6 mb-4"
        >
          <p className="text-sm text-muted-foreground mb-2">Today&apos;s prompt:</p>
          <h3 className="text-lg font-semibold text-primary mb-4">{journalPrompts[currentPrompt]}</h3>
          
          <textarea
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="Write your thoughts here..."
            className="w-full p-4 rounded-xl bg-muted text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[200px]"
          />
          
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} disabled={!entry.trim()}>
              {saved ? 'Saved!' : 'Save Entry'}
            </Button>
            <Button variant="outline" onClick={() => setCurrentPrompt((prev) => (prev + 1) % journalPrompts.length)}>
              New Prompt
            </Button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

// Sleep Stories Modal with Speech Synthesis
function SleepStoriesModal({ onClose }: { onClose: () => void }) {
  const [playing, setPlaying] = useState<string | null>(null)
  const [currentText, setCurrentText] = useState('')
  const synthRef = useRef<SpeechSynthesis | null>(null)

  // Sleep story scripts
  const storyScripts: Record<string, string[]> = {
    '1': [
      "Close your eyes and take a deep breath...",
      "Imagine yourself walking through a beautiful garden...",
      "The air is warm and filled with the sweet scent of flowers...",
      "You see colorful butterflies dancing in the sunlight...",
      "A gentle breeze caresses your skin as you walk along a peaceful path...",
      "Let all your worries drift away like clouds in the sky...",
      "You are safe, you are calm, you are at peace...",
    ],
    '2': [
      "Picture a cozy cabin nestled in the mountains...",
      "Snow falls gently outside the window...",
      "You're wrapped in a warm blanket by the fireplace...",
      "The crackling fire fills the room with warmth and comfort...",
      "Outside, the world is quiet and still...",
      "Your breathing becomes slow and steady...",
      "With each breath, you sink deeper into relaxation...",
    ],
    '3': [
      "You're sitting on a quiet beach at sunset...",
      "The waves gently lap at the shore...",
      "The sky is painted in shades of orange and pink...",
      "Seagulls call softly in the distance...",
      "The sand is warm beneath you...",
      "As the sun sets, your eyelids grow heavy...",
      "Peace washes over you like the gentle waves...",
    ],
    '4': [
      "You walk along a path through an ancient forest...",
      "Tall trees tower above, their leaves rustling softly...",
      "Dappled sunlight filters through the canopy...",
      "Birds sing their evening songs...",
      "The air is fresh and cool...",
      "Each step takes you deeper into tranquility...",
      "Nature embraces you with its peaceful presence...",
    ],
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [])

  const playStory = (storyId: string) => {
    if (synthRef.current) {
      synthRef.current.cancel()
    }

    if (playing === storyId) {
      setPlaying(null)
      setCurrentText('')
      return
    }

    setPlaying(storyId)
    const script = storyScripts[storyId] || []
    let index = 0

    const speakNext = () => {
      if (index >= script.length || playing !== storyId) {
        setPlaying(null)
        setCurrentText('')
        return
      }

      const text = script[index]
      setCurrentText(text)

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.8 // Slow and calming
      utterance.pitch = 0.9
      utterance.volume = 0.8

      // Find a soothing female voice
      const voices = synthRef.current?.getVoices() || []
      const femaleVoice = voices.find(v => 
        v.name.toLowerCase().includes('female') ||
        v.name.toLowerCase().includes('samantha') ||
        v.name.toLowerCase().includes('karen') ||
        v.lang.includes('en')
      )
      if (femaleVoice) utterance.voice = femaleVoice

      utterance.onend = () => {
        index++
        setTimeout(speakNext, 2000) // Pause between sentences
      }

      synthRef.current?.speak(utterance)
    }

    speakNext()
  }

  const handleClose = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
    }
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto"
    >
      <div className="px-4 py-6">
        <button
          onClick={handleClose}
          className="flex items-center gap-2 text-muted-foreground mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-chart-5/10">
            <Moon className="w-6 h-6 text-chart-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Sleep Stories</h2>
            <p className="text-sm text-muted-foreground">Drift off peacefully</p>
          </div>
        </div>

        {/* Now Playing */}
        {playing && currentText && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-2xl bg-chart-5/10 border border-chart-5/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Volume2 className="w-4 h-4 text-chart-5" />
              <span className="text-sm font-medium text-chart-5">Now Playing</span>
            </div>
            <p className="text-sm text-foreground italic">&ldquo;{currentText}&rdquo;</p>
          </motion.div>
        )}

        <div className="flex flex-col gap-3">
          {sleepStories.map((story) => (
            <motion.button
              key={story.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => playStory(story.id)}
              className={cn(
                "flex items-center gap-4 p-4 rounded-2xl transition-all w-full text-left",
                playing === story.id ? "bg-chart-5 text-chart-5-foreground" : "glass"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                playing === story.id ? "bg-chart-5-foreground/20" : "bg-chart-5/10"
              )}>
                {playing === story.id ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Moon className={cn("w-6 h-6", playing === story.id ? "" : "text-chart-5")} />
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">{story.title}</h4>
                <p className={cn("text-sm", playing === story.id ? "opacity-70" : "text-muted-foreground")}>
                  {story.description} - {story.duration}
                </p>
              </div>
              {playing === story.id && (
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ scaleY: [1, 1.5, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                      className="w-1 h-4 bg-chart-5-foreground/50 rounded-full"
                    />
                  ))}
                </div>
              )}
            </motion.button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Tap a story to hear calming narration. Tap again to stop.
        </p>
      </div>
    </motion.div>
  )
}

// Chat Support Modal - Opens the AI Assistant
function ChatSupportModal({ onClose }: { onClose: () => void }) {
  const { setActiveTab } = useAppStore()

  useEffect(() => {
    setActiveTab('assistant')
    onClose()
  }, [setActiveTab, onClose])

  return null
}

export function MentalHealthScreen() {
  const [activeModal, setActiveModal] = useState<'music' | 'journal' | 'sleep' | 'chat' | null>(null)

  return (
    <>
      <AnimatePresence>
        {activeModal === 'music' && <CalmingMusicModal onClose={() => setActiveModal(null)} />}
        {activeModal === 'journal' && <GuidedJournalModal onClose={() => setActiveModal(null)} />}
        {activeModal === 'sleep' && <SleepStoriesModal onClose={() => setActiveModal(null)} />}
        {activeModal === 'chat' && <ChatSupportModal onClose={() => setActiveModal(null)} />}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col gap-6 px-4 pb-24"
      >
        {/* Header */}
        <div className="flex items-center gap-3 pt-4">
          <div className="p-3 rounded-xl bg-accent/10">
            <Brain className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Mental Wellness</h2>
            <p className="text-sm text-muted-foreground">Take care of your mind</p>
          </div>
        </div>

        {/* Mood Tracker */}
        <MoodTracker />

        {/* Affirmation */}
        <AffirmationCard />

        {/* Breathing Exercises */}
        <BreathingWidget />

        {/* Helplines */}
        <section>
          <h3 className="font-semibold mb-4">Talk to Someone</h3>
          <div className="flex flex-col gap-3">
            {helplines.map((helpline, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.98 }}
                onClick={() => window.location.href = `tel:${helpline.phone}`}
                className="flex items-center gap-4 p-4 rounded-2xl glass hover:bg-muted/50 transition-all w-full text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{helpline.name}</h4>
                  <p className="text-sm text-muted-foreground">{helpline.description}</p>
                </div>
                <span className="text-sm font-mono text-primary">{helpline.phone}</span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Self-Care Resources */}
        <section>
          <h3 className="font-semibold mb-4">Self-Care Resources</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Headphones, label: 'Calming Music', color: 'bg-primary/10 text-primary', action: 'music' },
              { icon: BookOpen, label: 'Guided Journal', color: 'bg-accent/10 text-accent', action: 'journal' },
              { icon: Moon, label: 'Sleep Stories', color: 'bg-chart-5/10 text-chart-5', action: 'sleep' },
              { icon: MessageCircle, label: 'Chat Support', color: 'bg-success/10 text-success', action: 'chat' },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveModal(item.action as 'music' | 'journal' | 'sleep' | 'chat')}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl glass hover:bg-muted/50"
                >
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", item.color)}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium">{item.label}</span>
                </motion.button>
              )
            })}
          </div>
        </section>

        {/* Encouraging Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-2xl glass"
        >
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-destructive" />
            <span className="font-semibold">Remember</span>
          </div>
          <p className="text-sm text-muted-foreground">
            It&apos;s okay to not be okay. Taking time for your mental health is not selfish - 
            it&apos;s necessary. You matter, and your feelings are valid.
          </p>
        </motion.div>
      </motion.div>
    </>
  )
}
