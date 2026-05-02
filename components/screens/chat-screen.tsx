'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { 
  MessageCircle, Send, Bot, User, Sparkles,
  Shield, Heart, Phone, MapPin, Lightbulb, AlertTriangle
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface QuickAction {
  label: string
  message: string
  icon: typeof Shield
}

const quickActions: QuickAction[] = [
  { label: 'Safety Tips', message: 'Can you give me some important safety tips for traveling alone?', icon: Shield },
  { label: 'Feel Unsafe', message: 'I am feeling unsafe right now. What should I do?', icon: Heart },
  { label: 'Find Help', message: 'Help me find safe places and emergency contacts near me.', icon: MapPin },
  { label: 'Talk to Someone', message: 'I need someone to talk to. Can you help me with mental health resources?', icon: Phone },
]

const quickReplies = [
  "Tell me more",
  "What are my rights?",
  "Safety tips for night travel",
  "I need immediate help",
]

function getUIMessageText(parts: Array<{ type: string; text?: string }>): string {
  if (!parts || !Array.isArray(parts)) return ''
  return parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text' && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
}

export function ChatScreen() {
  const { setActiveTab, triggerSos } = useAppStore()
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const welcomeMessage = {
    id: 'welcome',
    role: 'assistant' as const,
    parts: [
      {
        type: 'text' as const,
        text: "Hi there! I'm Abhaya, your safety companion. I'm here to help you with safety tips, emergency guidance, and emotional support. How can I assist you today?",
      },
    ],
  }

  const { messages: chatMessages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })

  // Combine welcome message with chat messages
  const messages = [welcomeMessage, ...chatMessages]

  const isLoading = status === 'streaming' || status === 'submitted'

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = (text: string) => {
    if (!text.trim() || isLoading) return
    sendMessage({ text })
    setInputValue('')
  }

  const handleQuickAction = (action: QuickAction) => {
    if (action.label === 'Find Help') {
      setActiveTab('map')
    } else {
      handleSend(action.message)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col h-[calc(100vh-140px)]"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-accent" />
          </div>
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-background" />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold">Abhaya Assistant</h2>
          <p className="text-xs text-muted-foreground">
            {isLoading ? 'Typing...' : 'Always here to help'}
          </p>
        </div>
        <Button
          variant="destructive"
          size="sm"
          className="gap-1"
          onClick={triggerSos}
        >
          <AlertTriangle className="w-4 h-4" />
          SOS
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((message, index) => {
            const isUser = message.role === 'user'
            const text = getUIMessageText(message.parts || [])
            const isFirst = index === 0

            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-3",
                  isUser ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                  isUser ? "bg-primary" : "bg-accent/20"
                )}>
                  {isUser ? (
                    <User className="w-4 h-4 text-primary-foreground" />
                  ) : (
                    <Bot className="w-4 h-4 text-accent" />
                  )}
                </div>
                
                <div className={cn(
                  "flex flex-col gap-2 max-w-[80%]",
                  isUser ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "p-3 rounded-2xl",
                    isUser 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "glass rounded-tl-sm"
                  )}>
                    <p className="text-sm whitespace-pre-line">{text}</p>
                  </div>
                  
                  {/* Show quick actions only for the first assistant message */}
                  {isFirst && !isUser && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {quickActions.map((action, i) => {
                        const Icon = action.icon
                        return (
                          <button
                            key={i}
                            onClick={() => handleQuickAction(action)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm hover:bg-primary/20 transition-colors"
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {action.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
              <Bot className="w-4 h-4 text-accent" />
            </div>
            <div className="glass px-4 py-2 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                    className="w-2 h-2 rounded-full bg-muted-foreground"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      <div className="px-4 py-2 border-t border-border">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {quickReplies.map((reply, i) => (
            <button
              key={i}
              onClick={() => handleSend(reply)}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-full bg-muted text-sm whitespace-nowrap hover:bg-muted/80 transition-colors disabled:opacity-50"
            >
              {reply}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border">
        <form 
          onSubmit={(e) => {
            e.preventDefault()
            handleSend(inputValue)
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="flex-1 h-12 px-4 rounded-xl bg-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
          />
          <Button
            type="submit"
            size="icon"
            className="w-12 h-12 rounded-xl"
            disabled={!inputValue.trim() || isLoading}
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </motion.div>
  )
}
