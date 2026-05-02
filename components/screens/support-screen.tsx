'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Heart, Phone, Shield, Home, FileText, MapPin,
  ChevronRight, ExternalLink, AlertCircle, Users,
  Scale, BookOpen, HeartHandshake, MessageCircle,
  ArrowLeft, Sparkles, RefreshCw, CheckCircle2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Resource {
  id: string
  title: string
  description: string
  phone?: string
  icon: typeof Heart
  color: string
  link?: string
}

interface DVQuestion {
  id: string
  question: string
  options: string[]
}

const dvQuestions: DVQuestion[] = [
  {
    id: 'frequency',
    question: 'How often do you experience hurtful behavior from your partner or family member?',
    options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Very frequently']
  },
  {
    id: 'type',
    question: 'What type of behavior are you experiencing?',
    options: ['Verbal abuse/insults', 'Emotional manipulation', 'Physical harm', 'Financial control', 'Isolation from family/friends', 'Multiple types']
  },
  {
    id: 'safety',
    question: 'Do you feel physically safe at home?',
    options: ['Yes, always', 'Usually, but not always', 'Sometimes I feel unsafe', 'Often feel unsafe', 'Rarely or never feel safe']
  },
  {
    id: 'support',
    question: 'Do you have someone you can confide in about your situation?',
    options: ['Yes, multiple people', 'Yes, one person', 'Not sure who to trust', 'No one nearby', 'I have been isolated from support']
  },
  {
    id: 'children',
    question: 'Are there children involved or witnessing the situation?',
    options: ['No children involved', 'Yes, but they are not affected', 'Yes, they witness some incidents', 'Yes, they are directly affected', 'Prefer not to say']
  },
  {
    id: 'readiness',
    question: 'What kind of help are you looking for right now?',
    options: ['Just information for now', 'Want to talk to someone', 'Need help making a safety plan', 'Ready to take action', 'In immediate danger']
  },
]

const helplines: Resource[] = [
  { 
    id: '1', 
    title: 'Women Helpline', 
    description: '24/7 support for women in distress',
    phone: '181',
    icon: Phone,
    color: 'bg-destructive/10 text-destructive'
  },
  { 
    id: '2', 
    title: 'NCW Helpline', 
    description: 'National Commission for Women',
    phone: '7827-170-170',
    icon: Shield,
    color: 'bg-primary/10 text-primary'
  },
  { 
    id: '3', 
    title: 'Domestic Violence', 
    description: 'Protection of Women from DV Act',
    phone: '1091',
    icon: Home,
    color: 'bg-warning/10 text-warning'
  },
  { 
    id: '4', 
    title: 'Police Emergency', 
    description: 'For immediate police assistance',
    phone: '100',
    icon: AlertCircle,
    color: 'bg-chart-5/10 text-chart-5'
  },
]

const resources: Resource[] = [
  {
    id: '1',
    title: 'Know Your Rights',
    description: 'Legal rights under Domestic Violence Act, 2005',
    icon: Scale,
    color: 'bg-primary/10 text-primary',
    link: 'https://wcd.nic.in/act/protection-women-domestic-violence-act-2005'
  },
  {
    id: '2',
    title: 'Find Shelter Homes',
    description: 'Safe shelters near your location',
    icon: Home,
    color: 'bg-success/10 text-success',
    link: 'https://ncw.nic.in/important-links/list-swadhar-homes'
  },
  {
    id: '3',
    title: 'Legal Aid Services',
    description: 'Free legal help and representation',
    icon: FileText,
    color: 'bg-accent/10 text-accent',
    link: 'https://nalsa.gov.in/'
  },
  {
    id: '4',
    title: 'Support Groups',
    description: 'Connect with survivors and counselors',
    icon: Users,
    color: 'bg-warning/10 text-warning',
    link: 'https://www.icrw.org/publications/resources-for-survivors-of-domestic-violence/'
  },
]

const safetyPlan = [
  'Identify safe areas in your home with exits',
  'Keep important documents in a safe place',
  'Memorize emergency numbers',
  'Pack an emergency bag with essentials',
  'Identify trusted neighbors or friends',
  'Know the location of nearest police station',
]

function HelplineCard({ resource }: { resource: Resource }) {
  const Icon = resource.icon
  
  const handleCall = () => {
    if (resource.phone) {
      window.location.href = `tel:${resource.phone}`
    }
  }
  
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={handleCall}
      className="flex items-center gap-4 p-4 rounded-2xl glass hover:bg-muted/50 transition-all w-full text-left"
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", resource.color)}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold">{resource.title}</h4>
        <p className="text-sm text-muted-foreground">{resource.description}</p>
      </div>
      {resource.phone && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono font-semibold text-primary">{resource.phone}</span>
          <Phone className="w-4 h-4 text-primary" />
        </div>
      )}
    </motion.button>
  )
}

function ResourceCard({ resource }: { resource: Resource }) {
  const Icon = resource.icon
  
  const handleClick = () => {
    if (resource.link) {
      window.open(resource.link, '_blank', 'noopener,noreferrer')
    }
  }
  
  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-4 p-4 rounded-2xl glass hover:bg-muted/50 transition-all w-full text-left"
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", resource.color)}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold">{resource.title}</h4>
        <p className="text-sm text-muted-foreground">{resource.description}</p>
      </div>
      <ExternalLink className="w-5 h-5 text-muted-foreground" />
    </motion.button>
  )
}

function DVAssessment({ onClose }: { onClose: () => void }) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>([])
  const [showResult, setShowResult] = useState(false)
  const [aiResponse, setAiResponse] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, { question: dvQuestions[currentQuestion].question, answer }]
    setAnswers(newAnswers)

    if (currentQuestion < dvQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    } else {
      // All questions answered, get AI suggestions
      getAISuggestions(newAnswers)
    }
  }

  const getAISuggestions = async (allAnswers: { question: string; answer: string }[]) => {
    setIsLoading(true)
    setShowResult(true)

    try {
      const response = await fetch('/api/dv-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: allAnswers }),
      })

      if (!response.ok) throw new Error('Failed to get suggestions')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          
          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')
          
          for (const line of lines) {
            const trimmed = line.trim()
            if (trimmed.startsWith('data:')) {
              const data = trimmed.slice(5).trim()
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                if (parsed.type === 'text-delta' && parsed.delta) {
                  fullContent += parsed.delta
                  setAiResponse(fullContent)
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error getting AI suggestions:', error)
      setAiResponse('We encountered an issue getting personalized suggestions. Please reach out to Women Helpline at 181 for immediate support. Remember, you are not alone and help is available.')
    } finally {
      setIsLoading(false)
    }
  }

  const resetAssessment = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setShowResult(false)
    setAiResponse('')
    onClose()
  }

  if (showResult) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 bg-background overflow-y-auto"
      >
        <div className="px-4 py-6">
          <button
            onClick={resetAssessment}
            className="flex items-center gap-2 text-muted-foreground mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Support
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-primary/10">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Your Personalized Guidance</h2>
              <p className="text-sm text-muted-foreground">Based on your responses</p>
            </div>
          </div>

          {isLoading && !aiResponse && (
            <div className="flex flex-col items-center justify-center py-12">
              <RefreshCw className="w-8 h-8 text-primary animate-spin mb-3" />
              <p className="text-sm text-muted-foreground">Preparing personalized guidance...</p>
            </div>
          )}

          {aiResponse && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="prose prose-sm max-w-none"
            >
              <div className="glass rounded-2xl p-6 whitespace-pre-line">
                {aiResponse.split('\n').map((line, i) => {
                  if (line.startsWith('## ')) {
                    return <h3 key={i} className="text-lg font-bold mt-4 mb-2 text-primary">{line.replace('## ', '')}</h3>
                  } else if (line.startsWith('### ')) {
                    return <h4 key={i} className="font-semibold mt-3 mb-1">{line.replace('### ', '')}</h4>
                  } else if (line.startsWith('- ') || line.startsWith('* ')) {
                    return <li key={i} className="ml-4 text-sm">{line.replace(/^[-*] /, '')}</li>
                  } else if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-semibold mt-3">{line.replace(/\*\*/g, '')}</p>
                  } else if (line.trim()) {
                    return <p key={i} className="text-sm text-muted-foreground mb-2">{line}</p>
                  }
                  return null
                })}
              </div>
            </motion.div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <Button
              variant="destructive"
              className="w-full h-12 gap-2"
              onClick={() => window.location.href = 'tel:181'}
            >
              <Phone className="w-5 h-5" />
              Call Women Helpline (181)
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={resetAssessment}
            >
              Return to Support Page
            </Button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-background overflow-y-auto"
    >
      <div className="px-4 py-6">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-muted-foreground mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Support
        </button>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {dvQuestions.length}
            </span>
            <span className="text-sm font-medium text-primary">
              {Math.round(((currentQuestion + 1) / dvQuestions.length) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${((currentQuestion + 1) / dvQuestions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-lg font-semibold flex-1">{dvQuestions[currentQuestion].question}</h3>
          </div>

          <div className="flex flex-col gap-3">
            {dvQuestions[currentQuestion].options.map((option, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(option)}
                className="flex items-center justify-between p-4 rounded-xl bg-muted hover:bg-muted/80 transition-all text-left"
              >
                <span>{option}</span>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Note */}
        <p className="text-xs text-muted-foreground text-center mt-6 px-4">
          Your responses are private and will help us provide personalized support. 
          This is not a diagnostic tool.
        </p>
      </div>
    </motion.div>
  )
}

export function SupportScreen() {
  const [showSafetyPlan, setShowSafetyPlan] = useState(false)
  const [showAssessment, setShowAssessment] = useState(false)

  if (showAssessment) {
    return <DVAssessment onClose={() => setShowAssessment(false)} />
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col gap-6 px-4 pb-24"
    >
      {/* Header */}
      <div className="flex items-center gap-3 pt-4">
        <div className="p-3 rounded-xl bg-destructive/10">
          <HeartHandshake className="w-6 h-6 text-destructive" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Domestic Violence Support</h2>
          <p className="text-sm text-muted-foreground">You are not alone. Help is available.</p>
        </div>
      </div>

      {/* Emergency Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-destructive">Are you in immediate danger?</h4>
            <p className="text-sm text-muted-foreground mt-1">
              If you are in immediate danger, call the police at 100 or use the SOS button.
            </p>
            <Button 
              size="sm" 
              variant="destructive" 
              className="mt-3 gap-2"
              onClick={() => window.location.href = 'tel:100'}
            >
              <Phone className="w-4 h-4" />
              Call Emergency
            </Button>
          </div>
        </div>
      </motion.div>

      {/* AI Assessment CTA */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowAssessment(true)}
        className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left flex-1">
            <h4 className="font-semibold">Get Personalized Support</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Answer a few questions to receive AI-powered guidance tailored to your situation.
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-primary" />
        </div>
      </motion.button>

      {/* Helplines */}
      <section>
        <h3 className="font-semibold mb-4">24/7 Helplines</h3>
        <div className="flex flex-col gap-3">
          {helplines.map((helpline) => (
            <HelplineCard key={helpline.id} resource={helpline} />
          ))}
        </div>
      </section>

      {/* Safety Plan */}
      <section>
        <button
          onClick={() => setShowSafetyPlan(!showSafetyPlan)}
          className="flex items-center justify-between w-full p-4 rounded-2xl glass mb-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left">
              <h4 className="font-semibold">Create a Safety Plan</h4>
              <p className="text-sm text-muted-foreground">Plan ahead for emergencies</p>
            </div>
          </div>
          <ChevronRight className={cn(
            "w-5 h-5 text-muted-foreground transition-transform",
            showSafetyPlan && "rotate-90"
          )} />
        </button>

        <AnimatePresence>
          {showSafetyPlan && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="glass rounded-2xl p-4"
            >
              <ul className="space-y-3">
                {safetyPlan.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Resources */}
      <section>
        <h3 className="font-semibold mb-4">Resources & Support</h3>
        <div className="flex flex-col gap-3">
          {resources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>

      {/* Encouraging Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10"
      >
        <div className="flex items-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-primary" />
          <span className="font-semibold text-primary">Remember</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Abuse is never your fault. You deserve to be safe and treated with respect. 
          Reaching out for help is a brave first step.
        </p>
      </motion.div>
    </motion.div>
  )
}
