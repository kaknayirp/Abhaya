'use client'

import { motion } from 'framer-motion'
import { AlertCircle, Lightbulb, Shield, MapPin, Clock } from 'lucide-react'
import { useAppStore, Incident, SafetyStatus } from '@/lib/store'
import { cn } from '@/lib/utils'

const incidentIcons: Record<string, typeof AlertCircle> = {
  'Harassment': AlertCircle,
  'Poor Lighting': Lightbulb,
  'Safe Zone': Shield,
}

const severityColors: Record<SafetyStatus, string> = {
  safe: 'text-success bg-success/10',
  moderate: 'text-warning bg-warning/10',
  risky: 'text-destructive bg-destructive/10',
}

function IncidentCard({ incident, index }: { incident: Incident; index: number }) {
  const Icon = incidentIcons[incident.type] || AlertCircle

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="flex gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
    >
      <div className={cn("p-2 rounded-lg shrink-0", severityColors[incident.severity])}>
        <Icon className="w-4 h-4" />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h4 className="font-medium text-sm truncate">{incident.type}</h4>
          <span className={cn(
            "text-xs px-2 py-0.5 rounded-full capitalize",
            severityColors[incident.severity]
          )}>
            {incident.severity}
          </span>
        </div>
        
        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
          {incident.description}
        </p>
        
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {incident.location}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {incident.time}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

export function IncidentsFeed() {
  const { incidents } = useAppStore()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass rounded-2xl p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Nearby Reports</h3>
        <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted">
          {incidents.length} reports
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {incidents.map((incident, index) => (
          <IncidentCard key={incident.id} incident={incident} index={index} />
        ))}
      </div>
    </motion.div>
  )
}
