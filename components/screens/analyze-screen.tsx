'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AlertTriangle, ChevronRight, Shield, MapPin, Phone,
  Users, Clock, Eye, Volume2, Lightbulb, CheckCircle2,
  ArrowLeft, AlertCircle
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Question {
  id: string
  question: string
  options: { id: string; label: string; risk: number }[]
  icon: typeof AlertTriangle
}

const questions: Question[] = [
  {
    id: 'location',
    question: 'Where are you right now?',
    icon: MapPin,
    options: [
      { id: 'public', label: 'In a crowded public place', risk: 0 },
      { id: 'semi', label: 'In a less crowded area', risk: 1 },
      { id: 'isolated', label: 'In an isolated/dark area', risk: 3 },
      { id: 'unknown', label: 'Somewhere unfamiliar', risk: 2 },
    ]
  },
  {
    id: 'people',
    question: 'Are there people around you?',
    icon: Users,
    options: [
      { id: 'many', label: 'Many people around', risk: 0 },
      { id: 'few', label: 'A few people nearby', risk: 1 },
      { id: 'alone', label: 'I am alone', risk: 2 },
      { id: 'followed', label: 'Someone seems to be following me', risk: 3 },
    ]
  },
  {
    id: 'time',
    question: 'What time is it?',
    icon: Clock,
    options: [
      { id: 'day', label: 'Daytime (6 AM - 6 PM)', risk: 0 },
      { id: 'evening', label: 'Evening (6 PM - 9 PM)', risk: 1 },
      { id: 'night', label: 'Night (9 PM - 12 AM)', risk: 2 },
      { id: 'late', label: 'Late night (after 12 AM)', risk: 3 },
    ]
  },
  {
    id: 'feeling',
    question: 'How are you feeling?',
    icon: Eye,
    options: [
      { id: 'safe', label: 'I feel safe', risk: 0 },
      { id: 'uncomfortable', label: 'Slightly uncomfortable', risk: 1 },
      { id: 'anxious', label: 'Anxious and alert', risk: 2 },
      { id: 'scared', label: 'Scared and threatened', risk: 3 },
    ]
  },
  {
    id: 'transport',
    question: 'How are you traveling?',
    icon: MapPin,
    options: [
      { id: 'own', label: 'In my own vehicle', risk: 0 },
      { id: 'public', label: 'Public transport', risk: 1 },
      { id: 'cab', label: 'Cab/Auto (verified)', risk: 1 },
      { id: 'walking', label: 'Walking alone', risk: 2 },
      { id: 'unknown_cab', label: 'Unverified cab/sharing', risk: 3 },
    ]
  },
]

const recommendations: Record<string, { title: string; actions: string[]; urgency: 'low' | 'medium' | 'high' }> = {
  low: {
    title: 'You seem to be in a relatively safe situation',
    urgency: 'low',
    actions: [
      'Keep your phone charged and accessible',
      'Stay aware of your surroundings',
      'Share your live location with a trusted contact',
      'Have emergency numbers ready',
    ]
  },
  medium: {
    title: 'Moderate risk detected - Stay alert',
    urgency: 'medium',
    actions: [
      'Move towards a more public/lit area if possible',
      'Share your live location immediately',
      'Keep someone on call or text regularly',
      'Identify nearby safe spots (stores, stations)',
      'Have your SOS ready to trigger if needed',
    ]
  },
  high: {
    title: 'High risk situation - Take immediate action',
    urgency: 'high',
    actions: [
      'Move to a safe, public place immediately',
      'Call a trusted contact or emergency services',
      'Share your live location with multiple contacts',
      'Stay on the phone with someone',
      'If being followed, enter a store or approach security',
      'Use the SOS feature if you feel threatened',
    ]
  }
}

export function AnalyzeScreen() {
  const { setActiveTab, triggerSos } = useAppStore()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResult, setShowResult] = useState(false)
  const [riskScore, setRiskScore] = useState(0)

  const handleAnswer = (questionId: string, optionId: string, risk: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }))
    setRiskScore(prev => prev + risk)

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    } else {
      setShowResult(true)
    }
  }

  const getRiskLevel = () => {
    const maxPossibleScore = questions.length * 3
    const percentage = (riskScore / maxPossibleScore) * 100
    
    if (percentage <= 25) return 'low'
    if (percentage <= 60) return 'medium'
    return 'high'
  }

  const resetAnalysis = () => {
    setCurrentQuestion(0)
    setAnswers({})
    setShowResult(false)
    setRiskScore(0)
  }

  const question = questions[currentQuestion]
  const riskLevel = getRiskLevel()
  const result = recommendations[riskLevel]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col min-h-[calc(100vh-140px)] px-4 pb-24"
    >
      {/* Header */}
      <div className="flex items-center gap-3 py-4">
        <div className="p-3 rounded-xl bg-warning/10">
          <AlertTriangle className="w-6 h-6 text-warning" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Situation Analysis</h2>
          <p className="text-sm text-muted-foreground">Let us assess your safety</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!showResult ? (
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col"
          >
            {/* Progress */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span className="text-sm font-medium text-primary">
                  {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="glass rounded-2xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <question.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">{question.question}</h3>
              </div>

              <div className="flex flex-col gap-3">
                {question.options.map((option) => (
                  <motion.button
                    key={option.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(question.id, option.id, option.risk)}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left",
                      answers[question.id] === option.id
                        ? "border-primary bg-primary/5"
                        : "border-transparent bg-muted hover:bg-muted/80"
                    )}
                  >
                    <span>{option.label}</span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Back button */}
            {currentQuestion > 0 && (
              <button
                onClick={() => {
                  const prevQuestion = questions[currentQuestion - 1]
                  const prevAnswer = answers[prevQuestion.id]
                  const prevRisk = prevQuestion.options.find(o => o.id === prevAnswer)?.risk || 0
                  setRiskScore(prev => prev - prevRisk)
                  setCurrentQuestion(prev => prev - 1)
                }}
                className="flex items-center gap-2 text-muted-foreground self-start"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous question
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col"
          >
            {/* Risk Level Indicator */}
            <div className={cn(
              "p-6 rounded-2xl mb-6",
              riskLevel === 'low' && "bg-success/10 border border-success/20",
              riskLevel === 'medium' && "bg-warning/10 border border-warning/20",
              riskLevel === 'high' && "bg-destructive/10 border border-destructive/20"
            )}>
              <div className="flex items-center gap-3 mb-4">
                {riskLevel === 'low' ? (
                  <CheckCircle2 className="w-8 h-8 text-success" />
                ) : riskLevel === 'medium' ? (
                  <AlertCircle className="w-8 h-8 text-warning" />
                ) : (
                  <AlertTriangle className="w-8 h-8 text-destructive" />
                )}
                <div>
                  <p className={cn(
                    "text-sm font-medium",
                    riskLevel === 'low' && "text-success",
                    riskLevel === 'medium' && "text-warning",
                    riskLevel === 'high' && "text-destructive"
                  )}>
                    {riskLevel === 'low' ? 'Low Risk' : riskLevel === 'medium' ? 'Moderate Risk' : 'High Risk'}
                  </p>
                  <h3 className="text-lg font-semibold">{result.title}</h3>
                </div>
              </div>

              {/* Risk Meter */}
              <div className="mb-4">
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={cn(
                      "h-full",
                      riskLevel === 'low' && "bg-success",
                      riskLevel === 'medium' && "bg-warning",
                      riskLevel === 'high' && "bg-destructive"
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((riskScore / (questions.length * 3)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="glass rounded-2xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-primary" />
                <h4 className="font-semibold">Recommended Actions</h4>
              </div>
              <ul className="space-y-3">
                {result.actions.map((action, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm">{action}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <Button
                variant="outline"
                className="h-14 gap-2"
                onClick={() => setActiveTab('map')}
              >
                <MapPin className="w-5 h-5" />
                Find Safe Places
              </Button>
              <Button
                variant="outline"
                className="h-14 gap-2"
                onClick={() => setActiveTab('contacts')}
              >
                <Phone className="w-5 h-5" />
                Call Contact
              </Button>
            </div>

            {riskLevel === 'high' && (
              <Button
                size="lg"
                variant="destructive"
                className="h-14 text-lg mb-4"
                onClick={triggerSos}
              >
                <AlertTriangle className="w-5 h-5 mr-2" />
                Trigger SOS Alert
              </Button>
            )}

            <Button
              variant="secondary"
              onClick={resetAnalysis}
            >
              Start New Analysis
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
