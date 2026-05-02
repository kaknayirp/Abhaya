'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Smartphone, Volume2, Hand, MapPin, MessageSquare, AlertTriangle } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

interface GestureDetectionProps {
  enabled?: boolean
}

export function GestureDetection({ enabled = true }: GestureDetectionProps) {
  const { 
    user, 
    currentLocation, 
    triggerSos, 
    startRecording,
    emergencyContacts
  } = useAppStore()
  
  const [gestureDetected, setGestureDetected] = useState(false)
  const [alertStatus, setAlertStatus] = useState<string>('')
  const [showAlert, setShowAlert] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [whatsappUrls, setWhatsappUrls] = useState<{ name: string; url: string }[]>([])
  
  // Shake detection refs
  const lastAcceleration = useRef({ x: 0, y: 0, z: 0 })
  const shakeCount = useRef(0)
  const shakeTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastShakeTime = useRef(0)
  
  // Volume button detection refs
  const volumePressCount = useRef(0)
  const volumePressTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // Triple tap detection refs
  const tapCount = useRef(0)
  const tapTimeoutRef = useRef<NodeJS.Timeout | null>(null)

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
        () => resolve(currentLocation),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      )
    })
  }, [currentLocation])

  // Send alert to all emergency contacts via WhatsApp
  const sendAlertToGuardian = useCallback(async () => {
    if (isSending) return
    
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
      setAlertStatus('No emergency contacts set. Go to settings to add contacts.')
      setShowAlert(true)
      setTimeout(() => setShowAlert(false), 3000)
      return
    }
    
    setIsSending(true)
    setGestureDetected(true)
    setAlertStatus(`Getting live location...`)
    setShowAlert(true)
    
    try {
      // Get fresh live location first
      const liveLocation = await getLiveLocation()
      
      const userName = user?.name || 'User'
      
      // Generate emergency message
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
      
      const contactNames = contactsToAlert.map(c => c.name).join(', ')
      setAlertStatus(`EMERGENCY! Send WhatsApp to: ${contactNames}`)
      
      // Trigger SOS mode
      triggerSos()
      startRecording()
      setIsSending(false)
      
    } catch (error) {
      console.error('Error sending alert:', error)
      setAlertStatus('Error sending alert. Please call for help.')
      setIsSending(false)
      setTimeout(() => {
        setShowAlert(false)
        setGestureDetected(false)
      }, 3000)
    }
  }, [user, emergencyContacts, getLiveLocation, triggerSos, startRecording, isSending])

  // Handle shake detection
  const handleShake = useCallback(() => {
    if (!enabled || !user?.gestureEnabled || user?.selectedGesture !== 'shake') return
    
    const now = Date.now()
    
    // Debounce shakes - need at least 200ms between shakes
    if (now - lastShakeTime.current < 200) return
    lastShakeTime.current = now
    
    shakeCount.current += 1
    
    // Show feedback
    setAlertStatus(`Shake detected (${shakeCount.current}/3)`)
    setShowAlert(true)
    
    // Clear previous timeout
    if (shakeTimeoutRef.current) {
      clearTimeout(shakeTimeoutRef.current)
    }
    
    // If 3 shakes detected within 2 seconds, trigger alert
    if (shakeCount.current >= 3) {
      shakeCount.current = 0
      sendAlertToGuardian()
    } else {
      // Reset shake count after 2 seconds
      shakeTimeoutRef.current = setTimeout(() => {
        shakeCount.current = 0
        setShowAlert(false)
      }, 2000)
    }
  }, [enabled, user, sendAlertToGuardian])

  // Set up device motion listener for shake detection
  useEffect(() => {
    if (!enabled || !user?.gestureEnabled || user?.selectedGesture !== 'shake') return
    
    const SHAKE_THRESHOLD = 15
    
    const handleMotion = (event: DeviceMotionEvent) => {
      const acceleration = event.accelerationIncludingGravity
      if (!acceleration) return
      
      const { x, y, z } = acceleration
      if (x === null || y === null || z === null) return
      
      const deltaX = Math.abs(x - lastAcceleration.current.x)
      const deltaY = Math.abs(y - lastAcceleration.current.y)
      const deltaZ = Math.abs(z - lastAcceleration.current.z)
      
      const totalDelta = deltaX + deltaY + deltaZ
      
      if (totalDelta > SHAKE_THRESHOLD) {
        handleShake()
      }
      
      lastAcceleration.current = { x, y, z }
    }
    
    // Request permission on iOS 13+
    if (typeof DeviceMotionEvent !== 'undefined' && 
        typeof (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function') {
      (DeviceMotionEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission()
        .then(permissionState => {
          if (permissionState === 'granted') {
            window.addEventListener('devicemotion', handleMotion)
          }
        })
        .catch(console.error)
    } else {
      window.addEventListener('devicemotion', handleMotion)
    }
    
    return () => {
      window.removeEventListener('devicemotion', handleMotion)
      if (shakeTimeoutRef.current) {
        clearTimeout(shakeTimeoutRef.current)
      }
    }
  }, [enabled, user?.gestureEnabled, user?.selectedGesture, handleShake])

  // Handle volume button press detection (using keyboard as fallback)
  useEffect(() => {
    if (!enabled || !user?.gestureEnabled || user?.selectedGesture !== 'volumePress') return
    
    const handleKeyDown = (event: KeyboardEvent) => {
      // Volume up/down keys, or use F1/F2 for testing on desktop
      if (event.key === 'AudioVolumeUp' || event.key === 'AudioVolumeDown' || 
          event.key === 'F1' || event.key === 'F2') {
        event.preventDefault()
        
        volumePressCount.current += 1
        
        setAlertStatus(`Volume press detected (${volumePressCount.current}/3)`)
        setShowAlert(true)
        
        if (volumePressTimeoutRef.current) {
          clearTimeout(volumePressTimeoutRef.current)
        }
        
        if (volumePressCount.current >= 3) {
          volumePressCount.current = 0
          sendAlertToGuardian()
        } else {
          volumePressTimeoutRef.current = setTimeout(() => {
            volumePressCount.current = 0
            setShowAlert(false)
          }, 2000)
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (volumePressTimeoutRef.current) {
        clearTimeout(volumePressTimeoutRef.current)
      }
    }
  }, [enabled, user?.gestureEnabled, user?.selectedGesture, sendAlertToGuardian])

  // Handle triple power button press (using screen touch as proxy)
  useEffect(() => {
    if (!enabled || !user?.gestureEnabled || user?.selectedGesture !== 'triplePress') return
    
    const handleTripleTap = () => {
      tapCount.current += 1
      
      setAlertStatus(`Screen tap detected (${tapCount.current}/3)`)
      setShowAlert(true)
      
      if (tapTimeoutRef.current) {
        clearTimeout(tapTimeoutRef.current)
      }
      
      if (tapCount.current >= 3) {
        tapCount.current = 0
        sendAlertToGuardian()
      } else {
        tapTimeoutRef.current = setTimeout(() => {
          tapCount.current = 0
          setShowAlert(false)
        }, 1000)
      }
    }
    
    // Create a hidden trigger area for testing
    const triggerArea = document.getElementById('gesture-trigger-area')
    if (triggerArea) {
      triggerArea.addEventListener('click', handleTripleTap)
    }
    
    // Also listen for keyboard shortcut (Space key triple press)
    let lastSpacePress = 0
    let spacePressCount = 0
    
    const handleSpacePress = (event: KeyboardEvent) => {
      if (event.code === 'Space' && !event.repeat) {
        const now = Date.now()
        
        if (now - lastSpacePress < 500) {
          spacePressCount += 1
        } else {
          spacePressCount = 1
        }
        
        lastSpacePress = now
        
        setAlertStatus(`Quick press detected (${spacePressCount}/3)`)
        setShowAlert(true)
        
        if (spacePressCount >= 3) {
          spacePressCount = 0
          sendAlertToGuardian()
        }
        
        setTimeout(() => {
          if (Date.now() - lastSpacePress >= 500) {
            spacePressCount = 0
            setShowAlert(false)
          }
        }, 1500)
      }
    }
    
    window.addEventListener('keydown', handleSpacePress)
    
    return () => {
      window.removeEventListener('keydown', handleSpacePress)
      if (triggerArea) {
        triggerArea.removeEventListener('click', handleTripleTap)
      }
      if (tapTimeoutRef.current) {
        clearTimeout(tapTimeoutRef.current)
      }
    }
  }, [enabled, user?.gestureEnabled, user?.selectedGesture, sendAlertToGuardian])

  // Get gesture icon and label
  const getGestureInfo = () => {
    switch (user?.selectedGesture) {
      case 'shake':
        return { icon: Smartphone, label: 'Shake 3 times', description: 'Shake your phone rapidly' }
      case 'volumePress':
        return { icon: Volume2, label: 'Volume 3x', description: 'Press volume button 3 times' }
      case 'triplePress':
        return { icon: Hand, label: 'Triple tap', description: 'Tap screen 3 times quickly' }
      default:
        return null
    }
  }

  const gestureInfo = getGestureInfo()

  if (!enabled || !user?.gestureEnabled || !gestureInfo) {
    return null
  }

  const GestureIcon = gestureInfo.icon

  return (
    <>
      {/* Alert Overlay with WhatsApp Buttons for All Contacts */}
      <AnimatePresence>
        {showAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "fixed top-20 left-4 right-4 z-50 p-4 rounded-2xl shadow-lg max-h-[60vh] overflow-y-auto",
              whatsappUrls.length > 0
                ? "bg-destructive text-destructive-foreground" 
                : gestureDetected 
                  ? "bg-destructive text-destructive-foreground" 
                  : "bg-warning text-warning-foreground"
            )}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {gestureDetected ? (
                  <>
                    {isSending ? (
                      <MapPin className="w-5 h-5 animate-pulse" />
                    ) : whatsappUrls.length > 0 ? (
                      <MessageSquare className="w-5 h-5" />
                    ) : (
                      <MessageSquare className="w-5 h-5" />
                    )}
                  </>
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
                <div className="flex-1">
                  <p className="font-medium text-sm">{alertStatus}</p>
                  {!gestureDetected && (
                    <p className="text-xs opacity-80">Keep going to trigger emergency alert</p>
                  )}
                </div>
              </div>
              
              {/* WhatsApp Send Button - Opens ALL contacts at once */}
              {whatsappUrls.length > 0 && (
                <div className="flex flex-col gap-2">
                  {/* Contact list preview */}
                  <div className="text-xs opacity-80 mb-1">
                    Alert will be sent to: {whatsappUrls.map(c => c.name).join(', ')}
                  </div>
                  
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
                      setAlertStatus(`Opening WhatsApp for ${whatsappUrls.length} contacts...`)
                    }}
                    className="flex items-center justify-center gap-2 w-full py-4 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-xl transition-colors text-lg animate-pulse"
                  >
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    SEND ALERT TO ALL {whatsappUrls.length} CONTACTS
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowAlert(false)
                      setWhatsappUrls([])
                      setGestureDetected(false)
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

      {/* Gesture Status Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 px-3 py-2 rounded-full bg-primary/10 text-primary text-xs"
      >
        <GestureIcon className="w-4 h-4" />
        <span>{gestureInfo.label} enabled</span>
      </motion.div>

      {/* Hidden trigger area for triple tap testing */}
      {user?.selectedGesture === 'triplePress' && (
        <div
          id="gesture-trigger-area"
          className="fixed bottom-32 right-4 w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center cursor-pointer z-30"
          title="Tap 3 times quickly to trigger emergency"
        >
          <Hand className="w-6 h-6 text-primary" />
        </div>
      )}
    </>
  )
}
