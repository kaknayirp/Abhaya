'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Shield, Mail, Lock, User, Phone, Eye, EyeOff, 
  ChevronRight, Key, Fingerprint, Sparkles, ArrowLeft,
  Hand, Volume2, Smartphone, UserPlus, Heart
} from 'lucide-react'
import { useAppStore, languageOptions } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type AuthMode = 'welcome' | 'login' | 'signup' | 'guardian' | 'language' | 'codewords' | 'gestures'

const gestureOptions = [
  { id: 'shake', label: 'Shake Phone 3 Times', icon: Smartphone, description: 'Quickly shake your phone to trigger SOS' },
  { id: 'volumePress', label: 'Volume Button 5x', icon: Volume2, description: 'Press volume button 5 times rapidly' },
  { id: 'triplePress', label: 'Triple Power Press', icon: Hand, description: 'Press power button 3 times quickly' },
] as const

export function AuthScreen() {
  const { login } = useAppStore()
  const [mode, setMode] = useState<AuthMode>('welcome')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    guardianName: '',
    guardianPhone: '',
    password: '',
    confirmPassword: '',
  })
  
  // Code words
  const [codeWords, setCodeWords] = useState<string[]>(['', '', ''])
  
  // Gesture
  const [selectedGesture, setSelectedGesture] = useState<'shake' | 'volumePress' | 'triplePress' | null>(null)
  
  // Language
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en-IN')

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleCodeWordChange = (index: number, value: string) => {
    setCodeWords(prev => {
      const updated = [...prev]
      updated[index] = value
      return updated
    })
  }

  const handleLogin = async () => {
    setIsLoading(true)
    // Simulate login
    await new Promise(resolve => setTimeout(resolve, 1000))
    login({
      id: '1',
      name: formData.name || 'User',
      email: formData.email,
      phone: formData.phone || '+91 98765 43210',
      guardianPhone: '',
      guardianName: '',
      codeWords: ['help me', 'bachao', 'red alert'],
      gestureEnabled: true,
      selectedGesture: 'shake',
      language: 'en-IN',
    })
    setIsLoading(false)
  }

  const handleSignupNext = () => {
    if (mode === 'signup') {
      setMode('guardian')
    } else if (mode === 'guardian') {
      setMode('language')
    } else if (mode === 'language') {
      setMode('codewords')
    } else if (mode === 'codewords') {
      setMode('gestures')
    } else if (mode === 'gestures') {
      handleCompleteSignup()
    }
  }

  const handleCompleteSignup = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    login({
      id: Date.now().toString(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      guardianName: formData.guardianName,
      guardianPhone: formData.guardianPhone,
      codeWords: codeWords.filter(w => w.trim() !== ''),
      gestureEnabled: selectedGesture !== null,
      selectedGesture,
      language: selectedLanguage,
    })
    setIsLoading(false)
  }

  const renderWelcome = () => (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 py-12"
    >
      {/* Logo & Branding */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.2 }}
        className="relative mb-8"
      >
        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
        <div className="relative w-32 h-32 rounded-full gradient-primary flex items-center justify-center shadow-xl">
          <Shield className="w-16 h-16 text-primary-foreground" />
        </div>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -inset-4 border-2 border-dashed border-primary/30 rounded-full"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold mb-3 text-balance">
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Abhaya
          </span>
        </h1>
        <p className="text-lg text-muted-foreground">Your Safety, Our Priority</p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">Fearless. Protected. Empowered.</span>
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
      </motion.div>

      {/* Features Preview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-3 gap-4 mb-12 w-full max-w-sm"
      >
        {[
          { icon: Key, label: 'Code Words' },
          { icon: Fingerprint, label: 'Gestures' },
          { icon: Shield, label: 'SOS Alert' },
        ].map((feature, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-2 p-3 rounded-2xl glass"
          >
            <feature.icon className="w-6 h-6 text-primary" />
            <span className="text-xs text-center text-muted-foreground">{feature.label}</span>
          </div>
        ))}
      </motion.div>

      {/* Auth Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex flex-col gap-3 w-full max-w-sm"
      >
        <Button
          size="lg"
          className="h-14 text-lg gap-2"
          onClick={() => setMode('signup')}
        >
          Get Started
          <ChevronRight className="w-5 h-5" />
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-14 text-lg"
          onClick={() => setMode('login')}
        >
          I already have an account
        </Button>
      </motion.div>
    </motion.div>
  )

  const renderLogin = () => (
    <motion.div
      key="login"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-screen px-6 py-8"
    >
      <button
        onClick={() => setMode('welcome')}
        className="flex items-center gap-2 text-muted-foreground mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex-1 flex flex-col">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
          <p className="text-muted-foreground">Sign in to continue to Abhaya</p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Email address"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="h-14 pl-12 rounded-xl"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className="h-14 pl-12 pr-12 rounded-xl"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Eye className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          </div>

          <button className="text-sm text-primary text-right">
            Forgot password?
          </button>
        </div>

        <div className="mt-auto pt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg"
            onClick={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>

          <p className="text-center text-sm text-muted-foreground mt-4">
            {"Don't have an account? "}
            <button 
              onClick={() => setMode('signup')}
              className="text-primary font-medium"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </motion.div>
  )

  const renderSignup = () => (
    <motion.div
      key="signup"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-screen px-6 py-8"
    >
      <button
        onClick={() => setMode('welcome')}
        className="flex items-center gap-2 text-muted-foreground mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex-1 flex flex-col">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <span className="px-2 py-1 rounded-full bg-primary text-primary-foreground text-xs">Step 1/5</span>
            Basic Info
          </div>
          <h2 className="text-3xl font-bold mb-2">Create Account</h2>
          <p className="text-muted-foreground">Let&apos;s get you started with Abhaya</p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Full name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="h-14 pl-12 rounded-xl"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Email address"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="h-14 pl-12 rounded-xl"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="tel"
              placeholder="Phone number"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              className="h-14 pl-12 rounded-xl"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Create password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className="h-14 pl-12 pr-12 rounded-xl"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Eye className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-auto pt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg gap-2"
            onClick={handleSignupNext}
            disabled={!formData.name || !formData.email || !formData.password}
          >
            Continue
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  )

  const renderGuardian = () => (
    <motion.div
      key="guardian"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-screen px-6 py-8"
    >
      <button
        onClick={() => setMode('signup')}
        className="flex items-center gap-2 text-muted-foreground mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex-1 flex flex-col">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <span className="px-2 py-1 rounded-full bg-primary text-primary-foreground text-xs">Step 2/5</span>
            Guardian Setup
          </div>
          <h2 className="text-3xl font-bold mb-2">Add Your Guardian</h2>
          <p className="text-muted-foreground">
            Add a trusted person who will receive your live location when you say your secret code word 4 or more times.
          </p>
        </div>

        <div className="p-4 rounded-2xl glass mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-5 h-5 text-destructive" />
            <span className="font-semibold">Why add a guardian?</span>
          </div>
          <p className="text-sm text-muted-foreground">
            When you say your secret code word 4 or more times within a minute, Abhaya will automatically send your live location to your guardian via SMS. The microphone stays on continuously in the background to detect your code words.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative">
            <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Guardian's name (e.g., Mom, Dad, Sister)"
              value={formData.guardianName}
              onChange={(e) => handleInputChange('guardianName', e.target.value)}
              className="h-14 pl-12 rounded-xl"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="tel"
              placeholder="Guardian's phone number"
              value={formData.guardianPhone}
              onChange={(e) => handleInputChange('guardianPhone', e.target.value)}
              className="h-14 pl-12 rounded-xl"
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          This person will receive an automatic SMS with your live location when you say the code word 4+ times.
        </p>

        <div className="mt-auto pt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg gap-2"
            onClick={handleSignupNext}
            disabled={!formData.guardianName || !formData.guardianPhone}
          >
            Continue
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  )

  const renderLanguage = () => (
    <motion.div
      key="language"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-screen px-6 py-8"
    >
      <button
        onClick={() => setMode('guardian')}
        className="flex items-center gap-2 text-muted-foreground mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex-1 flex flex-col">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <span className="px-2 py-1 rounded-full bg-primary text-primary-foreground text-xs">Step 3/5</span>
            Language Selection
          </div>
          <h2 className="text-3xl font-bold mb-2">Select Your Language</h2>
          <p className="text-muted-foreground">
            Choose your preferred regional language. This will be used for fake calls and AI assistant to sound more natural.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {languageOptions.map((lang) => {
            const isSelected = selectedLanguage === lang.code
            
            return (
              <motion.button
                key={lang.code}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedLanguage(lang.code)}
                className={cn(
                  "flex items-center justify-between p-4 rounded-2xl text-left transition-all",
                  isSelected 
                    ? "bg-primary text-primary-foreground" 
                    : "glass hover:bg-muted"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center text-lg font-semibold",
                    isSelected ? "bg-primary-foreground/20" : "bg-primary/10"
                  )}>
                    {lang.nativeName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-semibold">{lang.name}</h4>
                    <p className={cn(
                      "text-sm",
                      isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}>
                      {lang.nativeName}
                    </p>
                  </div>
                </div>
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                  isSelected ? "border-primary-foreground bg-primary-foreground" : "border-muted-foreground"
                )}>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-3 h-3 rounded-full bg-primary"
                    />
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>

        <div className="mt-auto pt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg gap-2"
            onClick={handleSignupNext}
          >
            Continue
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  )

  const renderCodeWords = () => (
    <motion.div
      key="codewords"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-screen px-6 py-8"
    >
      <button
        onClick={() => setMode('language')}
        className="flex items-center gap-2 text-muted-foreground mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex-1 flex flex-col">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <span className="px-2 py-1 rounded-full bg-primary text-primary-foreground text-xs">Step 4/5</span>
            Safety Setup
          </div>
          <h2 className="text-3xl font-bold mb-2">Secret Code Words</h2>
          <p className="text-muted-foreground">
            Set up words that will trigger an automatic SOS alert when spoken. Use simple, natural phrases you can use discreetly.
          </p>
        </div>

        <div className="p-4 rounded-2xl glass mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Key className="w-5 h-5 text-primary" />
            <span className="font-semibold">How it works</span>
          </div>
          <p className="text-sm text-muted-foreground">
            When voice detection is enabled and you say any of these words <strong>twice continuously</strong>, Abhaya will immediately:
          </p>
          <ul className="text-sm text-muted-foreground mt-2 space-y-1">
            <li>- Send your live location to your guardian via SMS</li>
            <li>- Send SOS alerts to your emergency contacts</li>
            <li>- Start audio/video recording</li>
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          {codeWords.map((word, index) => (
            <div key={index} className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary font-semibold">
                {index + 1}
              </span>
              <Input
                type="text"
                placeholder={
                  index === 0 ? 'e.g., "Help me"' :
                  index === 1 ? 'e.g., "Bachao" (Hindi)' :
                  'e.g., "Red alert"'
                }
                value={word}
                onChange={(e) => handleCodeWordChange(index, e.target.value)}
                className="h-14 pl-14 rounded-xl"
              />
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Tip: Choose words you can naturally say in a conversation without raising suspicion.
        </p>

        <div className="mt-auto pt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg gap-2"
            onClick={handleSignupNext}
            disabled={codeWords.filter(w => w.trim()).length === 0}
          >
            Continue
            <ChevronRight className="w-5 h-5" />
          </Button>
          <button
            onClick={handleSignupNext}
            className="w-full text-sm text-muted-foreground mt-4"
          >
            Skip for now
          </button>
        </div>
      </div>
    </motion.div>
  )

  const renderGestures = () => (
    <motion.div
      key="gestures"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col min-h-screen px-6 py-8"
    >
      <button
        onClick={() => setMode('codewords')}
        className="flex items-center gap-2 text-muted-foreground mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex-1 flex flex-col">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <span className="px-2 py-1 rounded-full bg-primary text-primary-foreground text-xs">Step 5/5</span>
            Quick Access
          </div>
          <h2 className="text-3xl font-bold mb-2">Emergency Gesture</h2>
          <p className="text-muted-foreground">
            Choose a discreet gesture to trigger SOS without opening the app.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {gestureOptions.map((gesture) => {
            const Icon = gesture.icon
            const isSelected = selectedGesture === gesture.id
            
            return (
              <motion.button
                key={gesture.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedGesture(gesture.id)}
                className={cn(
                  "flex items-center gap-4 p-4 rounded-2xl text-left transition-all",
                  isSelected 
                    ? "bg-primary text-primary-foreground" 
                    : "glass hover:bg-muted"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  isSelected ? "bg-primary-foreground/20" : "bg-primary/10"
                )}>
                  <Icon className={cn(
                    "w-6 h-6",
                    isSelected ? "text-primary-foreground" : "text-primary"
                  )} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{gesture.label}</h4>
                  <p className={cn(
                    "text-sm",
                    isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                  )}>
                    {gesture.description}
                  </p>
                </div>
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                  isSelected ? "border-primary-foreground bg-primary-foreground" : "border-muted-foreground"
                )}>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-3 h-3 rounded-full bg-primary"
                    />
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>

        <div className="mt-auto pt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg"
            onClick={handleSignupNext}
            disabled={isLoading}
          >
            {isLoading ? 'Setting up...' : 'Complete Setup'}
          </Button>
          <button
            onClick={handleCompleteSignup}
            className="w-full text-sm text-muted-foreground mt-4"
          >
            Skip for now
          </button>
        </div>
      </div>
    </motion.div>
  )

  return (
    <main className="min-h-screen gradient-bg">
      <AnimatePresence mode="wait">
        {mode === 'welcome' && renderWelcome()}
        {mode === 'login' && renderLogin()}
        {mode === 'signup' && renderSignup()}
        {mode === 'guardian' && renderGuardian()}
        {mode === 'language' && renderLanguage()}
        {mode === 'codewords' && renderCodeWords()}
        {mode === 'gestures' && renderGestures()}
      </AnimatePresence>
    </main>
  )
}
