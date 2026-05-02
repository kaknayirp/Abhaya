'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, AlertTriangle, MapPin, MessageSquare, Send } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

// Web Speech API type declarations
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance
    webkitSpeechRecognition: new () => SpeechRecognitionInstance
  }
}

export function VoiceTrigger() {
  const { 
    isListening, 
    setListening, 
    alwaysListening,
    setAlwaysListening,
    triggerSos, 
    user, 
    currentLocation,
    setDetectedWord,
    startRecording,
    emergencyContacts,
    incrementKeywordCount,
    resetKeywordCounts,
    isAuthenticated
  } = useAppStore()
  
  const [lastDetectedWord, setLastDetectedWord] = useState<string | null>(null)
  const [showAlert, setShowAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [isSendingLocation, setIsSendingLocation] = useState(false)
  const [whatsappUrls, setWhatsappUrls] = useState<{ name: string; url: string }[]>([])
  const [transcript, setTranscript] = useState('')
  const [keywordProgress, setKeywordProgress] = useState<{ word: string; count: number } | null>(null)
  const [smsSending, setSmsSending] = useState(false)
  const [smsResult, setSmsResult] = useState<{ success: boolean; message: string } | null>(null)
  
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const lastDetectionTimeRef = useRef<number>(0)
  const TRIGGER_THRESHOLD = 4 // Number of times keyword must be said

  // Get fresh live location
  const getLiveLocation = useCallback((): Promise<{ lat: number; lng: number; address?: string } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(currentLocation)
        return
      }
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          
          // Try to get address
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            )
            const data = await response.json()
            const shortAddress = data.address?.suburb || data.address?.neighbourhood || data.address?.city || 'Your Location'
            resolve({ lat: latitude, lng: longitude, address: shortAddress })
          } catch {
            resolve({ lat: latitude, lng: longitude })
          }
        },
        () => {
          // Fallback to stored location
          resolve(currentLocation)
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      )
    })
  }, [currentLocation])

  // State for native SMS URLs
  const [smsUrls, setSmsUrls] = useState<{ name: string; phone: string; url: string }[]>([])

  // Send SMS using native SMS app (no API needed)
  const sendSmsAlert = useCallback(async (liveLocation: { lat: number; lng: number; address?: string } | null) => {
    setSmsSending(true)
    setSmsResult(null)
    
    // Get all contacts to alert
    const contactsToAlert: { name: string; phone: string }[] = []
    
    if (user?.guardianPhone) {
      contactsToAlert.push({
        name: user.guardianName || 'Guardian',
        phone: user.guardianPhone
      })
    }
    
    emergencyContacts
      .filter(contact => contact.autoAlert && contact.phone)
      .forEach(contact => {
        if (!contactsToAlert.some(c => c.phone.replace(/\D/g, '') === contact.phone.replace(/\D/g, ''))) {
          contactsToAlert.push({ name: contact.name, phone: contact.phone })
        }
      })
    
    if (contactsToAlert.length === 0) {
      setSmsResult({ success: false, message: 'No emergency contacts configured' })
      setSmsSending(false)
      return
    }
    
    // Create emergency message
    const userName = user?.name || 'User'
    const timestamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
    
    let locationText = 'Location unavailable'
    let mapLink = ''
    
    if (liveLocation) {
      mapLink = `https://maps.google.com/?q=${liveLocation.lat},${liveLocation.lng}`
      locationText = liveLocation.address 
        ? `${liveLocation.address}`
        : 'See map link'
    }
    
    const message = `EMERGENCY! ${userName} needs help! Location: ${locationText} ${mapLink} Time: ${timestamp} -Abhaya App`
    const encodedMessage = encodeURIComponent(message)
    
    // Generate SMS URLs for each contact
    const urls = contactsToAlert.map(contact => {
      let cleanPhone = contact.phone.replace(/[^\d+]/g, '')
      // Add country code if needed
      if (!cleanPhone.startsWith('+') && cleanPhone.length === 10) {
        cleanPhone = '+91' + cleanPhone
      }
      
      // Use sms: URL scheme - works on iOS and Android
      // Format: sms:phone?body=message (iOS) or sms:phone?body=message (Android)
      const smsUrl = `sms:${cleanPhone}?body=${encodedMessage}`
      
      return {
        name: contact.name,
        phone: cleanPhone,
        url: smsUrl
      }
    })
    
    setSmsUrls(urls)
    setSmsResult({ 
      success: true, 
      message: `Tap below to send SMS to ${contactsToAlert.length} contact(s)` 
    })
    setSmsSending(false)
    
    // Trigger SOS and recording
    triggerSos()
    startRecording()
    
    // Don't auto-redirect - let user tap the buttons
    // This prevents page crash on web browsers
  }, [user, emergencyContacts, triggerSos, startRecording])

  // Send WhatsApp message to all emergency contacts
  const sendWhatsAppImmediately = useCallback((liveLocation: { lat: number; lng: number; address?: string } | null) => {
    // Get all contacts to alert: guardian + emergency contacts with autoAlert enabled
    const contactsToAlert: { name: string; phone: string }[] = []
    
    // Add guardian if set
    if (user?.guardianPhone) {
      contactsToAlert.push({
        name: user.guardianName || 'Guardian',
        phone: user.guardianPhone
      })
    }
    
    // Add emergency contacts with autoAlert enabled
    emergencyContacts
      .filter(contact => contact.autoAlert && contact.phone)
      .forEach(contact => {
        // Avoid duplicates
        if (!contactsToAlert.some(c => c.phone.replace(/\D/g, '') === contact.phone.replace(/\D/g, ''))) {
          contactsToAlert.push({
            name: contact.name,
            phone: contact.phone
          })
        }
      })
    
    if (contactsToAlert.length === 0) {
      setAlertMessage('No emergency contacts set. Go to settings to add contacts.')
      setShowAlert(true)
      setTimeout(() => setShowAlert(false), 3000)
      return
    }
    
    const userName = user?.name || 'User'
    
    // Generate emergency message with live location
    const timestamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
    
    let locationText = 'Location unavailable'
    
    if (liveLocation) {
      const mapLink = `https://maps.google.com/?q=${liveLocation.lat},${liveLocation.lng}`
      locationText = liveLocation.address 
        ? `${liveLocation.address} - ${mapLink}`
        : mapLink
    }
    
    const message = `EMERGENCY ALERT!

${userName} needs help immediately!

LIVE Location:
${locationText}

Time: ${timestamp}

This is an automated SOS alert from Abhaya Safety App. Please call or reach out immediately.`
    
    const encodedMessage = encodeURIComponent(message)
    
    // Generate WhatsApp URLs for all contacts
    const urls = contactsToAlert.map(contact => {
      let cleanPhone = contact.phone.replace(/[^\d]/g, '')
      if (cleanPhone.length === 10) {
        cleanPhone = '91' + cleanPhone
      }
      return {
        name: contact.name,
        url: `https://wa.me/${cleanPhone}?text=${encodedMessage}`
      }
    })
    
    // Store WhatsApp URLs for clickable buttons
    setWhatsappUrls(urls)
    
    // Show alert with tap to send buttons
    const contactNames = contactsToAlert.map(c => c.name).join(', ')
    setAlertMessage(`EMERGENCY! Send WhatsApp to: ${contactNames}`)
    setShowAlert(true)
    
    // Trigger SOS and recording
    triggerSos()
    startRecording()
    
  }, [user, emergencyContacts, triggerSos, startRecording])

  // Check if word matches any code word
  const checkCodeWord = useCallback((transcript: string) => {
    if (!user?.codeWords || user.codeWords.length === 0) return null
    
    const normalizedTranscript = transcript.toLowerCase().trim()
    
    for (const codeWord of user.codeWords) {
      if (!codeWord) continue
      const normalizedCodeWord = codeWord.toLowerCase().trim()
      if (normalizedTranscript.includes(normalizedCodeWord)) {
        return codeWord
      }
    }
    return null
  }, [user?.codeWords])

  // Handle speech detection - Count keyword occurrences, trigger SMS at 4+
  const handleSpeechResult = useCallback(async (event: SpeechRecognitionEvent) => {
    // Get the latest transcript
    let currentTranscript = ''
    for (let i = 0; i < event.results.length; i++) {
      currentTranscript += event.results[i][0].transcript + ' '
    }
    currentTranscript = currentTranscript.trim()
    
    // Update displayed transcript
    setTranscript(currentTranscript)
    
    // Check for code word
    const detectedCodeWord = checkCodeWord(currentTranscript)
    
    if (detectedCodeWord) {
      const now = Date.now()
      const timeSinceLastDetection = now - lastDetectionTimeRef.current
      
      // Prevent rapid duplicate counts within 2 seconds
      if (timeSinceLastDetection < 2000 && lastDetectedWord === detectedCodeWord) {
        return
      }
      
      lastDetectionTimeRef.current = now
      setLastDetectedWord(detectedCodeWord)
      setDetectedWord(detectedCodeWord)
      
      // Increment the count for this keyword
      const newCount = incrementKeywordCount(detectedCodeWord)
      setKeywordProgress({ word: detectedCodeWord, count: newCount })
      
      // Show progress feedback
      if (newCount < TRIGGER_THRESHOLD) {
        setAlertMessage(`"${detectedCodeWord}" detected (${newCount}/${TRIGGER_THRESHOLD}) - Keep saying it to trigger alert`)
        setShowAlert(true)
        // Hide progress alert after 3 seconds
        setTimeout(() => {
          setShowAlert(false)
        }, 3000)
      }
      
      // If threshold reached (4+), trigger SMS alert
      if (newCount >= TRIGGER_THRESHOLD) {
        setTranscript('')
        resetKeywordCounts() // Reset counts after triggering
        
        setAlertMessage(`CODE WORD "${detectedCodeWord}" REPEATED ${newCount} TIMES! Sending SMS alert...`)
        setShowAlert(true)
        setIsSendingLocation(true)
        
        // Stop listening temporarily
        if (recognitionRef.current) {
          recognitionRef.current.stop()
        }
        
        try {
          // Get fresh live location
          const liveLocation = await getLiveLocation()
          
          // Send SMS automatically
          await sendSmsAlert(liveLocation)
          
          // Also prepare WhatsApp as backup
          sendWhatsAppImmediately(liveLocation)
          
        } catch (error) {
          console.error('Error sending emergency alert:', error)
          setAlertMessage('Error sending alert. Please try again or call for help.')
        } finally {
          setIsSendingLocation(false)
          setKeywordProgress(null)
        }
      }
    }
  }, [checkCodeWord, lastDetectedWord, setDetectedWord, getLiveLocation, sendSmsAlert, sendWhatsAppImmediately, incrementKeywordCount, resetKeywordCounts])

  // Track if speech recognition is supported and running
  const [speechSupported, setSpeechSupported] = useState(false)
  const [isRecognitionActive, setIsRecognitionActive] = useState(false)
  const [micPermissionDenied, setMicPermissionDenied] = useState(false)
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isStoppingRef = useRef(false)
  const lastStartTimeRef = useRef<number>(0)
  const quickFailCountRef = useRef(0)
  
  // Initialize speech recognition once on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (!SpeechRecognitionAPI) {
      setSpeechSupported(false)
      return
    }
    
    setSpeechSupported(true)
    
    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = user?.language || 'en-IN'
    
    recognition.onstart = () => {
      lastStartTimeRef.current = Date.now()
      setIsRecognitionActive(true)
      // Reset fail counter on successful start that lasts
      setTimeout(() => {
        if (isRecognitionActive) {
          quickFailCountRef.current = 0
        }
      }, 2000)
    }
    
    recognition.onresult = handleSpeechResult
    
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setMicPermissionDenied(true)
        setIsRecognitionActive(false)
        return
      }
    }
    
    recognition.onend = () => {
      setIsRecognitionActive(false)
      
      if (isStoppingRef.current) {
        isStoppingRef.current = false
        return
      }
      
      // Check if it ended too quickly (within 500ms) - likely permission/mic issue
      const duration = Date.now() - lastStartTimeRef.current
      if (duration < 500) {
        quickFailCountRef.current++
        // After 3 quick failures, stop trying
        if (quickFailCountRef.current >= 3) {
          setMicPermissionDenied(true)
          return
        }
      }
      
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current)
      }
      
      // Only restart if we haven't had too many failures
      if (quickFailCountRef.current < 3) {
        restartTimeoutRef.current = setTimeout(() => {
          if (recognitionRef.current && !isStoppingRef.current) {
            try {
              recognitionRef.current.start()
            } catch {
              // Already started or other issue
            }
          }
        }, 2000) // 2 second delay
      }
    }
    
    recognitionRef.current = recognition
    
    return () => {
      isStoppingRef.current = true
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      }
    }
  }, [handleSpeechResult, user?.language, isRecognitionActive])

  // Toggle listening on mic button click
  const toggleListening = () => {
    if (!recognitionRef.current || !speechSupported) return
    
    if (isRecognitionActive) {
      // Stop listening
      isStoppingRef.current = true
      recognitionRef.current.stop()
      setListening(false)
    } else {
      // Start listening
      quickFailCountRef.current = 0
      setMicPermissionDenied(false)
      isStoppingRef.current = false
      try {
        recognitionRef.current.start()
        setListening(true)
      } catch {
        // Already running
      }
    }
  }
  


  return (
    <div className="flex flex-col items-center gap-3">
      {/* Alert Overlay with Progress, SMS Status, and WhatsApp Buttons */}
      <AnimatePresence>
        {showAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "fixed top-20 left-4 right-4 z-50 p-4 rounded-2xl shadow-lg max-h-[60vh] overflow-y-auto",
              smsSending || smsResult?.success
                ? "bg-success text-success-foreground"
                : whatsappUrls.length > 0
                  ? "bg-destructive text-destructive-foreground" 
                  : isSendingLocation 
                    ? "bg-destructive text-destructive-foreground" 
                    : keywordProgress && keywordProgress.count < TRIGGER_THRESHOLD
                      ? "bg-primary text-primary-foreground"
                      : "bg-warning text-warning-foreground"
            )}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {smsSending ? (
                  <Send className="w-5 h-5 animate-pulse" />
                ) : isSendingLocation ? (
                  <MapPin className="w-5 h-5 animate-pulse" />
                ) : whatsappUrls.length > 0 ? (
                  <MessageSquare className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{alertMessage}</p>
                  {isSendingLocation && (
                    <p className="text-xs opacity-80 mt-1">Getting live location...</p>
                  )}
                  {smsSending && (
                    <p className="text-xs opacity-80 mt-1">Sending SMS to emergency contacts...</p>
                  )}
                  {smsResult && (
                    <p className={cn("text-xs mt-1", smsResult.success ? "opacity-90" : "opacity-80")}>
                      {smsResult.message}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Progress bar for keyword count */}
              {keywordProgress && keywordProgress.count < TRIGGER_THRESHOLD && (
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs">
                    <span>Keyword count</span>
                    <span>{keywordProgress.count}/{TRIGGER_THRESHOLD}</span>
                  </div>
                  <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-white rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(keywordProgress.count / TRIGGER_THRESHOLD) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
              )}
              
              {/* SMS Send Buttons - Opens native SMS app */}
              {smsUrls.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="text-xs opacity-80 mb-1 font-semibold">
                    Tap to send SMS:
                  </div>
                  
                  {/* Individual SMS buttons for each contact */}
                  {smsUrls.map((contact, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        // Open SMS in a way that works on both mobile and desktop
                        const link = document.createElement('a')
                        link.href = contact.url
                        link.target = '_blank'
                        link.rel = 'noopener noreferrer'
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)
                      }}
                      className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors text-base"
                    >
                      <Send className="w-5 h-5" />
                      SMS to {contact.name} ({contact.phone})
                    </button>
                  ))}
                  
                  <div className="border-t border-white/20 my-2" />
                  <div className="text-xs opacity-80 text-center">Or use WhatsApp:</div>
                </div>
              )}

              {/* WhatsApp Send Button - Opens ALL contacts at once */}
              {whatsappUrls.length > 0 && (
                <div className="flex flex-col gap-2">
                  {/* Single button that opens all WhatsApp chats */}
                  <button
                    onClick={() => {
                      // Open all WhatsApp URLs at once
                      whatsappUrls.forEach((contact, index) => {
                        setTimeout(() => {
                          window.open(contact.url, '_blank')
                        }, index * 300) // Small delay between each to prevent blocking
                      })
                      // Show success message
                      setAlertMessage(`Opening WhatsApp for ${whatsappUrls.length} contacts...`)
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-xl transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    WhatsApp All {whatsappUrls.length} Contacts
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowAlert(false)
                      setWhatsappUrls([])
                      setSmsUrls([])
                    }}
                    className="w-full py-2 px-4 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-colors text-sm"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mic button - clickable to start if not active */}
      <button
        onClick={() => {
          if (recognitionRef.current && !isRecognitionActive) {
            // Reset failure state on manual click
            quickFailCountRef.current = 0
            setMicPermissionDenied(false)
            try {
              recognitionRef.current.start()
            } catch {
              // Already started
            }
          }
        }}
        className={cn(
          "relative w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors",
          isRecognitionActive 
            ? "bg-primary shadow-primary/30" 
            : "bg-secondary hover:bg-secondary/80"
        )}
        aria-label={isRecognitionActive ? "Voice listening is active" : "Tap to start listening"}
      >
        <Mic className={cn(
          "w-6 h-6",
          isRecognitionActive ? "text-primary-foreground" : "text-secondary-foreground"
        )} />
        
        {/* Status indicator */}
        <span className={cn(
          "absolute top-0 right-0 w-3 h-3 rounded-full border-2 border-background",
          isRecognitionActive ? "bg-green-500" : "bg-yellow-500"
        )} />
      </button>

      {/* Status text below mic */}
      <div className="flex flex-col items-center gap-2">
        <span className={cn(
          "text-[10px] px-2 py-0.5 rounded-full font-medium",
          isRecognitionActive 
            ? "bg-success/20 text-success" 
            : "bg-warning/20 text-warning-foreground"
        )}>
          {isRecognitionActive ? 'Listening' : 'Tap mic to start'}
        </span>
        <p className="text-xs text-muted-foreground text-center">
          {!speechSupported 
            ? 'Speech recognition not supported'
            : micPermissionDenied
              ? 'Microphone access denied - check browser permissions'
              : isRecognitionActive 
                ? 'Listening for code words' 
                : 'Tap the microphone to enable'}
        </p>
        {transcript && (
          <p className="text-xs text-primary text-center max-w-48 truncate">
            Heard: &quot;{transcript}&quot;
          </p>
        )}
        {user?.codeWords && user.codeWords.filter(w => w).length > 0 && (
          <div className="flex flex-wrap gap-1 justify-center max-w-48">
            {user.codeWords.filter(w => w).slice(0, 3).map((word) => (
              <span
                key={word}
                className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary"
              >
                {word}
              </span>
            ))}
          </div>
        )}
        <p className="text-[10px] text-muted-foreground text-center mt-1">
          Say code word {TRIGGER_THRESHOLD}+ times to send SMS with your location
        </p>
      </div>
    </div>
  )
}
