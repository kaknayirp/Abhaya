'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  Phone, MapPin, Heart, Brain, 
  AlertTriangle, ChevronRight, Zap, Shield, Users,
  Navigation, Clock
} from 'lucide-react'
import { SOSButton } from '@/components/sos-button'
import { VoiceTrigger } from '@/components/voice-trigger'
import { GestureDetection } from '@/components/gesture-detection'
import { SafetyStatusCard } from '@/components/safety-status'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

interface QuickAction {
  id: string
  icon: typeof Phone
  label: string
  description: string
  color: string
  tab: string
}

const quickActions: QuickAction[] = [
  { 
    id: 'fakecall', 
    icon: Phone, 
    label: 'Fake Call', 
    description: 'Get out of situations',
    color: 'bg-success/10 text-success',
    tab: 'fakecall'
  },
  { 
    id: 'map', 
    icon: MapPin, 
    label: 'Safe Routes', 
    description: 'Find safe places',
    color: 'bg-primary/10 text-primary',
    tab: 'map'
  },
  { 
    id: 'dv', 
    icon: Heart, 
    label: 'DV Support', 
    description: 'Get help & resources',
    color: 'bg-destructive/10 text-destructive',
    tab: 'support'
  },
  { 
    id: 'mental', 
    icon: Brain, 
    label: 'Mental Health', 
    description: 'Talk to someone',
    color: 'bg-accent/10 text-accent',
    tab: 'mental'
  },
  { 
    id: 'analyze', 
    icon: AlertTriangle, 
    label: 'Situation Check', 
    description: 'Analyze your safety',
    color: 'bg-chart-5/10 text-chart-5',
    tab: 'analyze'
  },
]

function QuickActionCard({ action, onClick }: { action: QuickAction; onClick: () => void }) {
  const Icon = action.icon
  
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl glass hover:bg-muted/50 transition-all min-w-[100px]"
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", action.color)}>
        <Icon className="w-6 h-6" />
      </div>
      <span className="text-sm font-medium text-center">{action.label}</span>
    </motion.button>
  )
}

function StatusBadge() {
  const { currentLocation, isLoadingLocation, setCurrentLocation, setLoadingLocation } = useAppStore()
  const [address, setAddress] = useState<string>('Getting location...')

  useEffect(() => {
    if (navigator.geolocation) {
      setLoadingLocation(true)
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          setCurrentLocation({ lat: latitude, lng: longitude })
          
          // Reverse geocode to get address
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            )
            const data = await response.json()
            const shortAddress = data.address?.suburb || data.address?.neighbourhood || data.address?.city || 'Your Location'
            setAddress(shortAddress)
            setCurrentLocation({ lat: latitude, lng: longitude, address: shortAddress })
          } catch {
            setAddress('Location found')
          }
          setLoadingLocation(false)
        },
        () => {
          setAddress('Location unavailable')
          setLoadingLocation(false)
        },
        { enableHighAccuracy: true }
      )
    }
  }, [setCurrentLocation, setLoadingLocation])

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 px-4 py-3 rounded-2xl glass"
    >
      <div className="relative">
        <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
          <Navigation className="w-5 h-5 text-success" />
        </div>
        {!isLoadingLocation && currentLocation && (
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-background" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {isLoadingLocation ? 'Getting location...' : address}
        </p>
        <p className="text-xs text-muted-foreground">
          {currentLocation 
            ? `${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)}`
            : 'Enable location services'
          }
        </p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground" />
    </motion.div>
  )
}

function WelcomeBanner() {
  const { user } = useAppStore()
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  const getGreeting = () => {
    if (!mounted) return 'Hello'
    const hour = new Date().getHours()
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-4"
    >
      <h2 className="text-2xl font-bold text-balance">
        {getGreeting()}, <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{user?.name?.split(' ')[0] || 'there'}</span>
      </h2>
      <p className="text-muted-foreground mt-1">Stay safe. We&apos;re always here for you.</p>
    </motion.div>
  )
}

function SafetyTips() {
  const tips = [
    { icon: Shield, text: 'Share your live location with trusted contacts' },
    { icon: Users, text: 'Keep emergency contacts updated' },
    { icon: Zap, text: 'Practice your emergency gesture daily' },
    { icon: Clock, text: 'Set up check-in reminders for late nights' },
  ]
  
  const [currentTip, setCurrentTip] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [tips.length])
  
  const tip = tips[currentTip]
  const Icon = tip.icon
  
  return (
    <motion.div
      key={currentTip}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="px-4"
    >
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-primary font-medium mb-0.5">Safety Tip</p>
          <p className="text-sm text-foreground">{tip.text}</p>
        </div>
        <div className="flex gap-1">
          {tips.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-colors",
                i === currentTip ? "bg-primary" : "bg-primary/20"
              )} 
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export function HomeScreen() {
  const { setActiveTab } = useAppStore()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col gap-6 pb-24"
    >
      {/* Welcome Banner */}
      <WelcomeBanner />

      {/* Location Status */}
      <div className="px-4">
        <StatusBadge />
      </div>

      {/* SOS Section */}
      <section className="flex flex-col items-center py-4 gap-4">
        <SOSButton />
        <VoiceTrigger />
        <GestureDetection />
      </section>

      {/* Quick Actions */}
      <section className="px-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Quick Actions</h3>
          <span className="text-xs text-muted-foreground">Tap to access</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((action) => (
            <QuickActionCard
              key={action.id}
              action={action}
              onClick={() => setActiveTab(action.tab)}
            />
          ))}
        </div>
      </section>

      {/* Safety Tips */}
      <SafetyTips />

      {/* Safety Status */}
      <section className="px-4">
        <SafetyStatusCard />
      </section>
    </motion.div>
  )
}
