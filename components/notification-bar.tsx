'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bell, X, MapPin, Shield, AlertTriangle, 
  Phone, Mic, Check, Clock
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

interface Notification {
  id: string
  type: 'info' | 'warning' | 'success' | 'danger'
  title: string
  message: string
  timestamp: Date
  read: boolean
}

export function NotificationBar() {
  const { 
    isListening, 
    isRecording, 
    isSosActive, 
    currentLocation,
    isLocationSharing,
    alertsSent,
    user
  } = useAppStore()
  
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showPanel, setShowPanel] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  // Generate notifications based on app state
  useEffect(() => {
    const newNotifications: Notification[] = []
    
    if (isSosActive) {
      newNotifications.push({
        id: 'sos-active',
        type: 'danger',
        title: 'SOS Active',
        message: 'Emergency alerts are being sent to your contacts',
        timestamp: new Date(),
        read: false
      })
    }
    
    if (isRecording) {
      newNotifications.push({
        id: 'recording',
        type: 'warning',
        title: 'Recording Active',
        message: 'Audio/video recording in progress',
        timestamp: new Date(),
        read: false
      })
    }
    
    if (isListening) {
      newNotifications.push({
        id: 'listening',
        type: 'info',
        title: 'Voice Detection On',
        message: `Listening for code words${user?.codeWords?.length ? `: ${user.codeWords.filter(w => w).join(', ')}` : ''}`,
        timestamp: new Date(),
        read: false
      })
    }
    
    if (alertsSent) {
      newNotifications.push({
        id: 'alerts-sent',
        type: 'success',
        title: 'Alerts Sent',
        message: 'Emergency contacts have been notified',
        timestamp: new Date(),
        read: false
      })
    }
    
    if (isLocationSharing && currentLocation) {
      newNotifications.push({
        id: 'location-sharing',
        type: 'info',
        title: 'Location Sharing',
        message: `Sharing: ${currentLocation.address || 'Current location'}`,
        timestamp: new Date(),
        read: false
      })
    }
    
    setNotifications(newNotifications)
    setUnreadCount(newNotifications.filter(n => !n.read).length)
  }, [isSosActive, isRecording, isListening, alertsSent, isLocationSharing, currentLocation, user?.codeWords])

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'danger': return AlertTriangle
      case 'warning': return Mic
      case 'success': return Check
      default: return Bell
    }
  }

  const getColor = (type: string) => {
    switch (type) {
      case 'danger': return 'bg-destructive text-destructive-foreground'
      case 'warning': return 'bg-warning text-warning-foreground'
      case 'success': return 'bg-success text-success-foreground'
      default: return 'bg-primary text-primary-foreground'
    }
  }

  return (
    <div className="relative">
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowPanel(!showPanel)}
        className="p-2 rounded-xl hover:bg-muted transition-colors relative"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-muted-foreground" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center font-bold"
          >
            {unreadCount}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {showPanel && (
          <>
            <div 
              className="fixed inset-0 z-40"
              onClick={() => setShowPanel(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-0 top-full mt-2 w-80 max-h-[400px] overflow-hidden glass rounded-2xl shadow-lg z-50"
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="font-semibold">Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[300px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <Bell className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm">No notifications</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {notifications.map((notification) => {
                      const Icon = getIcon(notification.type)
                      return (
                        <motion.div
                          key={notification.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className={cn(
                            "flex items-start gap-3 p-4 transition-colors",
                            !notification.read && "bg-primary/5"
                          )}
                        >
                          <div className={cn(
                            "p-2 rounded-lg shrink-0",
                            getColor(notification.type)
                          )}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-medium text-sm">{notification.title}</h4>
                              <button
                                onClick={() => dismissNotification(notification.id)}
                                className="text-muted-foreground hover:text-foreground shrink-0"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {notification.message}
                            </p>
                            <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              <span>Just now</span>
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
