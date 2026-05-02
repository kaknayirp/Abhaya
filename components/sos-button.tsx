'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, X, MapPin, Phone, MessageSquare } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { sendGuardianAlert, type GuardianAlertParams, generateEmergencyMessage, formatPhoneForWhatsApp } from '@/lib/send-guardian-alert'

export function SOSButton() {
  const { isSosActive, triggerSos, cancelSos, isRecording, user, currentLocation } = useAppStore()
  const [holdProgress, setHoldProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const [countdown, setCountdown] = useState(3)
  const [guardianNotified, setGuardianNotified] = useState(false)
  const [notificationStatus, setNotificationStatus] = useState<string>('')
  const [pressCount, setPressCount] = useState(0)
  const [lastPressTime, setLastPressTime] = useState(0)
  const notificationSentRef = useRef(false)
  const pressTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const HOLD_DURATION = 1500 // ms to hold for activation
  const PRESS_TIMEOUT = 1000 // ms to reset press count

  // Function to notify guardian automatically via API
  const notifyGuardian = useCallback(async () => {
    if (notificationSentRef.current) return
    notificationSentRef.current = true
    
    const { emergencyContacts } = useAppStore.getState()
    const autoAlertContacts = emergencyContacts.filter(c => c.autoAlert)
    
    if (autoAlertContacts.length === 0) {
      setNotificationStatus('No emergency contacts enabled. Add one in settings.')
      return
    }

    setNotificationStatus(`Sending emergency alert to ${autoAlertContacts.length} contact(s)...`)

    try {
      let successCount = 0
      const results = await Promise.all(
        autoAlertContacts.map(async (contact) => {
          const alertParams: GuardianAlertParams = {
            guardianPhone: contact.phone,
            guardianName: contact.name,
            userName: user?.name || 'User',
            location: currentLocation
          }
          
          try {
            const result = await sendGuardianAlert(alertParams)
            if (result.success && result.smsSent) {
              successCount++
              return { success: true, name: contact.name }
            }
            return result
          } catch (error) {
            console.error(`Error sending to ${contact.name}:`, error)
            return { success: false, name: contact.name }
          }
        })
      )
      
      if (successCount > 0) {
        // At least one alert was sent successfully
        setNotificationStatus(
          `🚨 ALERT SENT to ${successCount} contact(s)! SMS & WhatsApp delivered.`
        )
        setGuardianNotified(true)
      } else {
        setNotificationStatus('Could not send alerts automatically. Please call for help.')
      }
    } catch (error) {
      console.error('Error sending notifications:', error)
      setNotificationStatus('Error sending alerts. Please call for help.')
    }
  }, [user, currentLocation])

  // Handle triple press to send alert to guardian via WhatsApp manually
  const handleTriplePress = useCallback(async () => {
    if (!user?.guardianPhone) {
      setNotificationStatus('No guardian phone number set. Add one in settings.')
      return
    }

    setNotificationStatus('Sending alert to guardian via WhatsApp...')
    
    const alertParams: GuardianAlertParams = {
      guardianPhone: user.guardianPhone,
      guardianName: user.guardianName || 'Guardian',
      userName: user.name || 'User',
      location: currentLocation
    }
    
    const message = generateEmergencyMessage(alertParams)
    const encodedMessage = encodeURIComponent(message)
    const whatsappPhone = formatPhoneForWhatsApp(user.guardianPhone)
    
    try {
      // Open WhatsApp with pre-filled message (manual sending)
      const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodedMessage}`
      window.open(whatsappUrl, '_blank')
      setNotificationStatus('WhatsApp opened with alert message for guardian')
    } catch (error) {
      console.error('Error opening WhatsApp:', error)
      setNotificationStatus('Could not open WhatsApp. Please contact guardian manually.')
    }
  }, [user, currentLocation])

  const handleStart = useCallback(() => {
    if (isSosActive) return
    
    const now = Date.now()
    if (pressTimeoutRef.current) {
      clearTimeout(pressTimeoutRef.current)
    }

    // Check if this is a new press sequence or continuation
    if (now - lastPressTime > PRESS_TIMEOUT) {
      setPressCount(1)
    } else {
      const newCount = pressCount + 1
      setPressCount(newCount)
      
      // If triple press detected
      if (newCount === 3) {
        handleTriplePress()
        setPressCount(0)
        setLastPressTime(0)
        return
      }
    }

    setLastPressTime(now)
    setHoldProgress(0)
    
    // Reset press count after timeout
    pressTimeoutRef.current = setTimeout(() => {
      setPressCount(0)
    }, PRESS_TIMEOUT)

    setIsHolding(true)
  }, [isSosActive, pressCount, lastPressTime, handleTriplePress])

  const handleEnd = useCallback(() => {
    setIsHolding(false)
    setHoldProgress(0)
    setCountdown(3)
  }, [])

  useEffect(() => {
    if (!isHolding) return

    const startTime = Date.now()
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min((elapsed / HOLD_DURATION) * 100, 100)
      setHoldProgress(progress)

      if (progress >= 100) {
        setIsHolding(false)
        triggerSos()
        clearInterval(interval)
      }
    }, 16)

    return () => clearInterval(interval)
  }, [isHolding, triggerSos])

  useEffect(() => {
    if (!isSosActive) {
      setCountdown(3)
      setGuardianNotified(false)
      setNotificationStatus('')
      notificationSentRef.current = false
      return
    }

    if (countdown <= 0) {
      // Send notification to guardian when countdown finishes
      notifyGuardian()
      return
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [isSosActive, countdown, notifyGuardian])

  if (isSosActive) {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <motion.div
          className="relative flex items-center justify-center"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div className="absolute inset-0 rounded-full bg-destructive/20 animate-ping" />
          <div className="w-40 h-40 rounded-full bg-gradient-to-br from-destructive to-destructive/80 flex flex-col items-center justify-center shadow-2xl">
            <span className="text-destructive-foreground text-lg font-medium">SOS Active</span>
            {countdown > 0 ? (
              <span className="text-destructive-foreground text-4xl font-bold">{countdown}</span>
            ) : (
              <span className="text-destructive-foreground text-sm">Alerting contacts...</span>
            )}
          </div>
        </motion.div>

        {/* Guardian Notification Status */}
        {notificationStatus && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm",
              guardianNotified ? "bg-success/20 text-success" : "glass"
            )}
          >
            {guardianNotified ? (
              <MessageSquare className="w-4 h-4" />
            ) : (
              <Phone className="w-4 h-4 animate-pulse" />
            )}
            <span>{notificationStatus}</span>
          </motion.div>
        )}

        {/* Location Status */}
        {currentLocation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full glass text-sm"
          >
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-foreground truncate max-w-[200px]">
              {currentLocation.address || `${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)}`}
            </span>
          </motion.div>
        )}

        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full glass text-sm"
          >
            <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
            <span className="text-foreground">Recording in progress</span>
          </motion.div>
        )}

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={cancelSos}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-secondary text-secondary-foreground font-medium"
        >
          <X className="w-5 h-5" />
          Cancel SOS
        </motion.button>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {pressCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm font-medium text-destructive"
        >
          Emergency Alert: Press {3 - pressCount} more time{3 - pressCount !== 1 ? 's' : ''}
        </motion.div>
      )}
      
      <motion.button
        onMouseDown={handleStart}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={handleStart}
        onTouchEnd={handleEnd}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "relative w-40 h-40 rounded-full flex items-center justify-center",
          "bg-gradient-to-br from-destructive to-destructive/80",
          "shadow-2xl shadow-destructive/30",
          "transition-transform duration-200",
          !isHolding && "sos-pulse"
        )}
        style={{
          touchAction: 'none',
        }}
        aria-label="Hold to activate SOS or press 3 times for guardian alert"
      >
        {/* Progress ring */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-destructive-foreground/20"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="text-destructive-foreground"
            strokeDasharray={301.59}
            strokeDashoffset={301.59 - (301.59 * holdProgress) / 100}
          />
        </svg>

        <div className="flex flex-col items-center">
          <Shield className="w-12 h-12 text-destructive-foreground mb-1" />
          <span className="text-destructive-foreground font-bold text-xl">SOS</span>
        </div>
      </motion.button>

      <AnimatePresence>
        {isHolding && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-sm text-muted-foreground"
          >
            Hold to activate emergency SOS
          </motion.p>
        )}
      </AnimatePresence>

      {!isHolding && (
        <p className="text-sm text-muted-foreground text-center">
          Press and hold for emergency
        </p>
      )}
    </div>
  )
}
