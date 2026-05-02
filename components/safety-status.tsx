'use client'

import { motion } from 'framer-motion'
import { ShieldCheck, ShieldAlert, AlertTriangle, MapPin, Share2 } from 'lucide-react'
import { useAppStore, SafetyStatus } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'

const statusConfig: Record<SafetyStatus, {
  icon: typeof ShieldCheck
  label: string
  description: string
  bgClass: string
  textClass: string
}> = {
  safe: {
    icon: ShieldCheck,
    label: 'Safe Zone',
    description: 'Well-lit area with security presence',
    bgClass: 'bg-success/10',
    textClass: 'text-success',
  },
  moderate: {
    icon: ShieldAlert,
    label: 'Moderate Risk',
    description: 'Stay alert and aware of surroundings',
    bgClass: 'bg-warning/10',
    textClass: 'text-warning',
  },
  risky: {
    icon: AlertTriangle,
    label: 'High Risk Area',
    description: 'Consider an alternate route',
    bgClass: 'bg-destructive/10',
    textClass: 'text-destructive',
  },
}

export function SafetyStatusCard() {
  const { safetyStatus, currentLocation, isLocationSharing, toggleLocationSharing } = useAppStore()
  const config = statusConfig[safetyStatus]
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-4"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-xl", config.bgClass)}>
            <Icon className={cn("w-5 h-5", config.textClass)} />
          </div>
          <div>
            <h3 className={cn("font-semibold", config.textClass)}>{config.label}</h3>
            <p className="text-xs text-muted-foreground">{config.description}</p>
          </div>
        </div>
        
        {safetyStatus === 'safe' && (
          <motion.div
            className={cn("w-3 h-3 rounded-full bg-success safe-glow")}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <MapPin className="w-4 h-4" />
        <span className="truncate">
          {currentLocation 
            ? `${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)}`
            : 'Location unavailable'}
        </span>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm">Share Live Location</span>
        </div>
        <Switch
          checked={isLocationSharing}
          onCheckedChange={toggleLocationSharing}
          aria-label="Toggle location sharing"
        />
      </div>
    </motion.div>
  )
}
