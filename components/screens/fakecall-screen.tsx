'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Phone, PhoneCall, PhoneOff, User, Clock, 
  ChevronRight, Plus, Settings, Volume2, VolumeX,
  Mic, MicOff, Globe
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface CallerProfile {
  id: string
  name: string
  label: string
  delay: number
  gender: 'female' | 'male' // For voice selection
  voiceScripts: Record<string, string[]>
}

// Voice scripts in multiple Indian languages
const defaultProfiles: CallerProfile[] = [
  { 
    id: '1', 
    name: 'Mom', 
    label: 'Family', 
    delay: 5,
    gender: 'female',
    voiceScripts: {
      'en-IN': [
        "Hello beta, are you okay? I was just thinking about you.",
        "Where are you right now? Is everything alright?",
        "Come home soon, I made your favorite food.",
        "Okay, call me when you reach. Take care!",
      ],
      'hi-IN': [
        "हेलो बेटा, तुम ठीक हो? मैं तुम्हारे बारे में सोच रही थी।",
        "तुम अभी कहाँ हो? सब ठीक है?",
        "जल्दी घर आ जाओ, मैंने तुम्हारा पसंदीदा खाना बनाया है।",
        "ठीक है, पहुँचकर फोन करना। ध्यान रखना!",
      ],
      'ta-IN': [
        "ஹலோ கண்ணு, நீ நல்லா இருக்கியா? உன்னப் பத்தி நினைச்சேன்.",
        "நீ இப்போ எங்க இருக்க? எல்லாம் சரியா?",
        "சீக்கிரம் வீட்டுக்கு வா, உனக்கு பிடிச்ச சாப்பாடு பண்ணி இருக்கேன்.",
        "சரி, வீட்டுக்கு வந்ததும் போன் பண்ணு. பத்திரமா வா!",
      ],
      'te-IN': [
        "హలో బంగారం, నువ్వు బాగున్నావా? నిన్ను గురించి ఆలోచిస్తున్నాను.",
        "నువ్వు ఇప్పుడు ఎక్కడ ఉన్నావు? అంతా బాగుందా?",
        "త్వరగా ఇంటికి రా, నీకు ఇష్టమైనది చేశాను.",
        "సరే, ఇంటికి చేరగానే ఫోన్ చేయి. జాగ్రత్త!",
      ],
      'bn-IN': [
        "হ্যালো সোনা, তুমি ঠিক আছো? তোমার কথা ভাবছিলাম।",
        "তুমি এখন কোথায়? সব ঠিক আছে তো?",
        "তাড়াতাড়ি বাড়ি এসো, তোমার পছন্দের খাবার বানিয়েছি।",
        "ঠিক আছে, পৌঁছে ফোন করো। সাবধানে থেকো!",
      ],
      'mr-IN': [
        "हॅलो बाळा, तू ठीक आहेस का? तुझ्याबद्दल विचार करत होते.",
        "तू आता कुठे आहेस? सगळं ठीक आहे का?",
        "लवकर घरी ये, तुझं आवडतं जेवण बनवलंय.",
        "ठीक आहे, पोहोचलास की फोन कर. काळजी घे!",
      ],
      'gu-IN': [
        "હેલો દીકરી, તું બરાબર છે? તારા વિશે વિચારતી હતી.",
        "તું અત્યારે ક્યાં છે? બધું બરાબર છે?",
        "જલ્દી ઘરે આવ, તારું મનગમતું ભોજન બનાવ્યું છે.",
        "ઠીક છે, પહોંચીને ફોન કરજે. સંભાળજે!",
      ],
      'kn-IN': [
        "ಹಲೋ ಕಂದ, ನೀನು ಚೆನ್ನಾಗಿದ್ದೀಯಾ? ನಿನ್ನ ಬಗ್ಗೆ ಯೋಚಿಸ್ತಾ ಇದ್ದೆ.",
        "ನೀನು ಈಗ ಎಲ್ಲಿದ್ದೀಯ? ಎಲ್ಲಾ ಸರಿ ಇದೆಯಾ?",
        "ಬೇಗ ಮನೆಗೆ ಬಾ, ನಿನಗೆ ಇಷ್ಟವಾದ ಊಟ ಮಾಡಿದ್ದೀನಿ.",
        "ಸರಿ, ಮನೆಗೆ ಬಂದ ಕೂಡಲೇ ಫೋನ್ ಮಾಡು. ಜಾಗ್ರತೆ!",
      ],
      'ml-IN': [
        "ഹലോ മോളേ, നീ സുഖമാണോ? നിന്നെപ്പറ്റി ഓർത്തു.",
        "നീ ഇപ്പോൾ എവിടെയാ? എല്ലാം ശരിയാണോ?",
        "വേഗം വീട്ടിലേക്ക് വാ, നിനക്കിഷ്ടമുള്ളത് ഉണ്ടാക്കിയിട്ടുണ്ട്.",
        "ശരി, എത്തിയാൽ വിളിക്കണേ. ശ്രദ്ധിക്കണേ!",
      ],
    }
  },
  { 
    id: '2', 
    name: 'Office', 
    label: 'Work', 
    delay: 10,
    gender: 'male',
    voiceScripts: {
      'en-IN': [
        "Hi, this is regarding the urgent meeting.",
        "We need you to join the call immediately.",
        "The client is waiting for your input.",
        "Please confirm when you can join.",
      ],
      'hi-IN': [
        "हाय, यह जरूरी मीटिंग के बारे में है।",
        "हमें आपको तुरंत कॉल में शामिल होना होगा।",
        "क्लाइंट आपके इनपुट का इंतजार कर रहा है।",
        "कृपया बताएं आप कब जॉइन कर सकते हैं।",
      ],
      'ta-IN': [
        "ஹாய், இது அவசர மீட்டிங் பற்றி.",
        "உடனே கால் ல சேரணும்.",
        "கிளையண்ட் உங்க பதில் காத்திருக்காங்க.",
        "எப்போ சேர முடியும் சொல்லுங்க.",
      ],
      'te-IN': [
        "హాయ్, ఇది అర్జెంట్ మీటింగ్ గురించి.",
        "వెంటనే కాల్ లో జాయిన్ అవ్వాలి.",
        "క్లయింట్ మీ కోసం వేచి ఉన్నారు.",
        "ఎప్పుడు జాయిన్ అవ్వగలరో చెప్పండి.",
      ],
      'bn-IN': [
        "হাই, এটা জরুরি মিটিং সম্পর্কে।",
        "এখনই কলে যোগ দিতে হবে।",
        "ক্লায়েন্ট আপনার জন্য অপেক্ষা করছে।",
        "কখন যোগ দিতে পারবেন জানান।",
      ],
      'mr-IN': [
        "हाय, हे तातडीच्या मीटिंगबद्दल आहे.",
        "तुम्हाला लगेच कॉलमध्ये सामील व्हावे लागेल.",
        "क्लायंट तुमच्या प्रतिसादाच�� वाट पाहत आहे.",
        "कधी सामील होऊ शकता ते सांगा.",
      ],
      'gu-IN': [
        "હાય, આ અર્જન્ટ મીટિંગ વિશે છે.",
        "તમારે તરત જ કોલમાં જોડાવું પડશે.",
        "ક્લાયન્ટ તમારી રાહ જોઈ રહ્યા છે.",
        "ક્યારે જોડાઈ શકો તે જણાવો.",
      ],
      'kn-IN': [
        "ಹಾಯ್, ಇದು ಅರ್ಜೆಂಟ್ ಮೀಟಿಂಗ್ ಬಗ್ಗೆ.",
        "ತಕ್ಷಣ ಕಾಲ್ ಗೆ ಸೇರಬೇಕು.",
        "ಕ್ಲೈಂಟ್ ನಿಮಗಾಗಿ ಕಾಯ್ತಾ ಇದ್ದಾರೆ.",
        "ಯಾವಾಗ ಸೇರಬಹುದು ಹೇಳಿ.",
      ],
      'ml-IN': [
        "ഹായ്, ഇത് അർജന്റ് മീറ്റിംഗിനെ കുറിച്ചാണ്.",
        "ഉടനെ കോളിൽ ചേരണം.",
        "ക്ലയന്റ് നിങ്ങളെ കാത്തിരിക്കുന്നു.",
        "എപ്പോൾ ചേരാൻ കഴിയും എന്ന് പറയൂ.",
      ],
    }
  },
  { 
    id: '3', 
    name: 'Brother', 
    label: 'Family', 
    delay: 3,
    gender: 'male',
    voiceScripts: {
      'en-IN': [
        "Hey! Where are you? I'm outside waiting.",
        "Should I come and pick you up?",
        "Just stay where you are, I'm on my way.",
        "Keep me on the call until I reach.",
      ],
      'hi-IN': [
        "अरे! तुम कहाँ हो? मैं बाहर इंतजार कर रहा हूँ।",
        "क्या मैं आकर तुम्हें पिक करूँ?",
        "जहाँ हो वहीं रुको, मैं आ रहा हूँ।",
        "जब तक मैं पहुँचूँ, फोन पर रहना।",
      ],
      'ta-IN': [
        "ஏய்! நீ எங்க இருக்க? நான் வெளியே வெயிட் பண்றேன்.",
        "நான் வந்து உன்னை பிக் பண்ணட்டுமா?",
        "அங்கேயே இரு, நான் வர்றேன்.",
        "நான் வர்றவரைக்கும் போன்ல இரு.",
      ],
      'te-IN': [
        "హేయ్! నువ్వు ఎక్కడ ఉన్నావు? నేను బయట వెయిట్ చేస్తున్నా.",
        "నేను వచ్చి నిన్ను పికప్ చేయనా?",
        "అక్కడే ఉండు, నేను వస్తున్నా.",
        "నేను వచ్చేవరకు ఫోన్ లో ఉండు.",
      ],
      'bn-IN': [
        "এই! তুমি ��োথায়? আমি বাইরে অপেক্ষা করছি।",
        "আমি এসে তোমাকে তুলে নেব?",
        "যেখানে আছো সেখানেই থাকো, আমি আসছি।",
        "আমি পৌঁছানো পর্যন্ত ফোনে থাকো।",
      ],
      'mr-IN': [
        "अरे! तू कुठे आहेस? मी बाहेर वाट पाहतोय.",
        "मी येऊन तुला पिक करू का?",
        "जिथे आहेस तिथेच थांब, मी येतोय.",
        "मी पोहोचेपर्यंत फोनवर राहा.",
      ],
      'gu-IN': [
        "અરે! તું ક્યાં છે? હું બહાર રાહ જોઉં છું.",
        "હું આવીને તને લઈ જાઉં?",
        "જ્યાં છે ત્યાં જ રહે, હું આવું છું.",
        "હું આવું ત્યાં સુધી ફોન પર રહે.",
      ],
      'kn-IN': [
        "ಏಯ್! ನೀನು ಎಲ್ಲಿದ್ದೀಯ? ನಾನು ಹೊರಗೆ ಕಾಯ್ತಾ ಇದ್ದೀನಿ.",
        "ನಾನು ಬಂದು ನಿನ್ನ ಕರ್ಕೊಂಡು ಹೋಗ್ಲಾ?",
        "ಎಲ್ಲಿದ್ದೀಯೋ ಅಲ್ಲೇ ಇರು, ನಾನು ಬರ್ತಾ ಇದ್ದೀನಿ.",
        "ನಾನು ಬರೋವರೆಗೂ ಫೋನ್ ಅಲ್ಲೇ ಇರು.",
      ],
      'ml-IN': [
        "ഹേയ്! നീ എവിടെയാ? ഞാൻ പുറത്ത് കാത്തിരിക്കുന്നു.",
        "ഞാൻ വന്ന് നിന്നെ കൂട്ടിക്കൊണ്ടുപോകട്ടെ?",
        "എവിടെയാണോ അവിടെ നിൽക്ക്, ഞാൻ വരുന്നു.",
        "ഞാൻ എത്തുന്നതുവരെ ഫോണിൽ ഉണ്ടാകണേ.",
      ],
    }
  },
]

const languageOptions = [
  { code: 'en-IN', name: 'English', nativeName: 'English' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'mr-IN', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu-IN', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം' },
]

function CallerProfileCard({ 
  profile, 
  onSelect, 
  isSelected 
}: { 
  profile: CallerProfile
  onSelect: () => void
  isSelected: boolean
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3 w-full p-4 rounded-xl transition-all text-left",
        isSelected 
          ? "bg-primary text-primary-foreground" 
          : "glass hover:bg-muted"
      )}
    >
      <div className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center",
        isSelected ? "bg-primary-foreground/20" : "bg-primary/10"
      )}>
        <User className={cn(
          "w-6 h-6",
          isSelected ? "text-primary-foreground" : "text-primary"
        )} />
      </div>
      <div className="flex-1">
        <h4 className="font-semibold">{profile.name}</h4>
        <p className={cn(
          "text-sm",
          isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
        )}>
          {profile.label} - {profile.delay}s delay
        </p>
      </div>
      <ChevronRight className={cn(
        "w-5 h-5",
        isSelected ? "text-primary-foreground" : "text-muted-foreground"
      )} />
    </motion.button>
  )
}

function IncomingCallOverlay({ 
  caller, 
  onAnswer, 
  onDecline 
}: { 
  caller: CallerProfile
  onAnswer: () => void
  onDecline: () => void
}) {
  const audioContextRef = useRef<AudioContext | null>(null)
  const oscillatorRef = useRef<OscillatorNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const ringtoneIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Play ringtone using Web Audio API
  useEffect(() => {
    // Create audio context
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return

    const playRingtone = () => {
      try {
        const audioContext = new AudioContextClass()
        audioContextRef.current = audioContext
        
        // Create oscillator for ringtone
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()
        
        oscillatorRef.current = oscillator
        gainNodeRef.current = gainNode
        
        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)
        
        // Classic phone ring pattern - dual tone
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(440, audioContext.currentTime) // A4
        
        // Create ring pattern: ring for 1s, pause for 2s
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
        
        // Ring pattern animation
        const ringDuration = 0.8
        const pauseDuration = 1.5
        const totalCycle = ringDuration + pauseDuration
        
        let currentTime = audioContext.currentTime
        for (let i = 0; i < 10; i++) {
          // Ring on
          gainNode.gain.setValueAtTime(0.3, currentTime)
          // Alternate between two frequencies for realistic ring
          oscillator.frequency.setValueAtTime(440, currentTime)
          oscillator.frequency.setValueAtTime(480, currentTime + 0.1)
          oscillator.frequency.setValueAtTime(440, currentTime + 0.2)
          oscillator.frequency.setValueAtTime(480, currentTime + 0.3)
          oscillator.frequency.setValueAtTime(440, currentTime + 0.4)
          oscillator.frequency.setValueAtTime(480, currentTime + 0.5)
          oscillator.frequency.setValueAtTime(440, currentTime + 0.6)
          // Ring off
          gainNode.gain.setValueAtTime(0, currentTime + ringDuration)
          currentTime += totalCycle
        }
        
        oscillator.start()
      } catch (error) {
        console.error('Error playing ringtone:', error)
      }
    }

    playRingtone()

    // Vibration pattern
    if ('vibrate' in navigator) {
      const vibrationInterval = setInterval(() => {
        navigator.vibrate([200, 100, 200, 100, 200])
      }, 2300)
      ringtoneIntervalRef.current = vibrationInterval
    }

    return () => {
      // Stop oscillator
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop()
        } catch {
          // Already stopped
        }
      }
      // Close audio context
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      // Stop vibration
      if (ringtoneIntervalRef.current) {
        clearInterval(ringtoneIntervalRef.current)
      }
      if ('vibrate' in navigator) {
        navigator.vibrate(0)
      }
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between py-16 px-6"
      style={{
        background: 'linear-gradient(180deg, oklch(0.3 0.15 320) 0%, oklch(0.15 0.1 320) 100%)'
      }}
    >
      <div className="flex flex-col items-center gap-4 pt-8">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center"
        >
          <User className="w-16 h-16 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold text-white">{caller.name}</h2>
        <p className="text-white/70">Incoming Call...</p>
      </div>

      <div className="flex items-center justify-center gap-16">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onDecline}
          className="w-16 h-16 rounded-full bg-destructive flex items-center justify-center shadow-lg"
        >
          <PhoneOff className="w-7 h-7 text-destructive-foreground" />
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.9 }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          onClick={onAnswer}
          className="w-16 h-16 rounded-full bg-success flex items-center justify-center shadow-lg"
        >
          <Phone className="w-7 h-7 text-success-foreground" />
        </motion.button>
      </div>
    </motion.div>
  )
}

function ActiveCallOverlay({ 
  caller,
  language,
  onEnd 
}: { 
  caller: CallerProfile
  language: string
  onEnd: () => void
}) {
  const [duration, setDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isSpeakerOn, setIsSpeakerOn] = useState(true)
  const [currentScriptIndex, setCurrentScriptIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [displayedText, setDisplayedText] = useState('')
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const voiceScript = caller.voiceScripts[language] || caller.voiceScripts['en-IN']

  useEffect(() => {
    const interval = setInterval(() => {
      setDuration((d) => d + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis
    }
  }, [])

  // Auto-play voice script with delays
  useEffect(() => {
    if (synthRef.current && !isPlaying && currentScriptIndex < voiceScript.length) {
      timerRef.current = setTimeout(() => {
        playVoice(voiceScript[currentScriptIndex])
      }, currentScriptIndex === 0 ? 1500 : 4000)

      return () => {
        if (timerRef.current) clearTimeout(timerRef.current)
      }
    }
  }, [currentScriptIndex, isPlaying, voiceScript])

  const playVoice = (text: string) => {
    if (!synthRef.current || isMuted) return

    setIsPlaying(true)
    setDisplayedText(text)

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language
    
    // Set voice characteristics based on gender for realistic human voice
    const isFemale = caller.gender === 'female'
    
    // Female voice: higher pitch, slightly slower rate for warmth
    // Male voice: lower pitch, normal rate
    utterance.pitch = isFemale ? 1.2 : 0.85
    utterance.rate = isFemale ? 0.92 : 0.95
    utterance.volume = 1.0
    
    // Find the best matching voice for language and gender
    const voices = synthRef.current.getVoices()
    
    // First try to find a voice matching both language and gender
    let selectedVoice = voices.find(v => {
      const matchesLang = v.lang === language || v.lang.startsWith(language.split('-')[0])
      const voiceNameLower = v.name.toLowerCase()
      
      if (isFemale) {
        // Look for female voice indicators
        return matchesLang && (
          voiceNameLower.includes('female') ||
          voiceNameLower.includes('woman') ||
          voiceNameLower.includes('zira') ||
          voiceNameLower.includes('samantha') ||
          voiceNameLower.includes('karen') ||
          voiceNameLower.includes('moira') ||
          voiceNameLower.includes('fiona') ||
          voiceNameLower.includes('veena') ||
          voiceNameLower.includes('lekha') ||
          voiceNameLower.includes('heera') ||
          voiceNameLower.includes('priya')
        )
      } else {
        // Look for male voice indicators
        return matchesLang && (
          voiceNameLower.includes('male') ||
          voiceNameLower.includes('man') ||
          voiceNameLower.includes('david') ||
          voiceNameLower.includes('daniel') ||
          voiceNameLower.includes('alex') ||
          voiceNameLower.includes('ravi') ||
          voiceNameLower.includes('hemant')
        )
      }
    })
    
    // Fallback to any voice matching the language
    if (!selectedVoice) {
      selectedVoice = voices.find(v => 
        v.lang === language || v.lang.startsWith(language.split('-')[0])
      )
    }
    
    // Last fallback to any Indian voice
    if (!selectedVoice) {
      selectedVoice = voices.find(v => v.lang.includes('IN') || v.lang.includes('hi'))
    }
    
    if (selectedVoice) {
      utterance.voice = selectedVoice
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setCurrentScriptIndex(prev => prev + 1)
    }
    
    utterance.onerror = () => {
      setIsPlaying(false)
      setCurrentScriptIndex(prev => prev + 1)
    }

    synthRef.current.speak(utterance)
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleEnd = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    onEnd()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between py-12 px-6"
      style={{
        background: 'linear-gradient(180deg, oklch(0.25 0.12 145) 0%, oklch(0.15 0.08 145) 100%)'
      }}
    >
      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="w-28 h-28 rounded-full bg-white/10 flex items-center justify-center">
          <User className="w-14 h-14 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white">{caller.name}</h2>
        <div className="flex items-center gap-2 text-white/70">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span>{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4">
        <AnimatePresence mode="wait">
          {displayedText && (
            <motion.div
              key={displayedText}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <p className="text-lg text-white/90 italic">&ldquo;{displayedText}&rdquo;</p>
              {isPlaying && (
                <div className="flex justify-center gap-1 mt-4">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ scaleY: [1, 2, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                      className="w-1 h-4 bg-white/50 rounded-full"
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full space-y-6">
        <div className="flex justify-center gap-8">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center transition-colors",
              isMuted ? "bg-white/30" : "bg-white/10"
            )}
          >
            {isMuted ? (
              <MicOff className="w-6 h-6 text-white" />
            ) : (
              <Mic className="w-6 h-6 text-white" />
            )}
          </button>
          
          <button
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center transition-colors",
              isSpeakerOn ? "bg-white/30" : "bg-white/10"
            )}
          >
            {isSpeakerOn ? (
              <Volume2 className="w-6 h-6 text-white" />
            ) : (
              <VolumeX className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        <div className="flex justify-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleEnd}
            className="w-16 h-16 rounded-full bg-destructive flex items-center justify-center shadow-lg"
          >
            <PhoneOff className="w-7 h-7 text-destructive-foreground" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

export function FakeCallScreen() {
  const { user, endFakeCall } = useAppStore()
  const [selectedProfile, setSelectedProfile] = useState<CallerProfile | null>(null)
  const [isIncoming, setIsIncoming] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState(user?.language || 'en-IN')
  const [showLanguageSelector, setShowLanguageSelector] = useState(false)
  const countdownRef = useRef<NodeJS.Timeout | null>(null)

  // Update language when user changes
  useEffect(() => {
    if (user?.language) {
      setSelectedLanguage(user.language)
    }
  }, [user?.language])

  const handleTriggerCall = () => {
    if (!selectedProfile) return
    setCountdown(selectedProfile.delay)
  }

  useEffect(() => {
    if (countdown === null || countdown <= 0) return

    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c === null || c <= 1) {
          clearInterval(interval)
          return 0
        }
        return c - 1
      })
    }, 1000)

    countdownRef.current = interval

    return () => {
      clearInterval(interval)
    }
  }, [countdown])

  useEffect(() => {
    if (countdown === 0) {
      setIsIncoming(true)
      setCountdown(null)
    }
  }, [countdown])

  const handleAnswer = () => {
    setIsIncoming(false)
    setIsActive(true)
  }

  const handleEndCall = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current)
    }
    setIsIncoming(false)
    setIsActive(false)
    setCountdown(null)
    endFakeCall()
  }

  const currentLang = languageOptions.find(l => l.code === selectedLanguage)

  return (
    <>
      <AnimatePresence>
        {isIncoming && selectedProfile && (
          <IncomingCallOverlay
            caller={selectedProfile}
            onAnswer={handleAnswer}
            onDecline={handleEndCall}
          />
        )}
        {isActive && selectedProfile && (
          <ActiveCallOverlay
            caller={selectedProfile}
            language={selectedLanguage}
            onEnd={handleEndCall}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col gap-6 px-4 pb-24"
      >
        {/* Header */}
        <div className="flex items-center gap-3 pt-4">
          <div className="p-3 rounded-xl bg-success/10">
            <PhoneCall className="w-6 h-6 text-success" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Fake Call</h2>
            <p className="text-sm text-muted-foreground">Escape uncomfortable situations</p>
          </div>
        </div>

        {/* Language Selector */}
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setShowLanguageSelector(!showLanguageSelector)}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <h4 className="font-semibold">Voice Language</h4>
                <p className="text-sm text-muted-foreground">
                  {currentLang?.name} ({currentLang?.nativeName})
                </p>
              </div>
            </div>
            <ChevronRight className={cn(
              "w-5 h-5 text-muted-foreground transition-transform",
              showLanguageSelector && "rotate-90"
            )} />
          </button>

          <AnimatePresence>
            {showLanguageSelector && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 grid grid-cols-3 gap-2"
              >
                {languageOptions.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLanguage(lang.code)
                      setShowLanguageSelector(false)
                    }}
                    className={cn(
                      "p-2 rounded-xl text-center transition-all",
                      selectedLanguage === lang.code
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80"
                    )}
                  >
                    <span className="text-xs font-medium">{lang.nativeName}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Quick Trigger */}
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="font-semibold mb-2">Quick Trigger</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Select a caller and tap the button. You&apos;ll receive a realistic incoming call with voice responses in {currentLang?.name}.
          </p>

          <AnimatePresence mode="wait">
            {countdown !== null ? (
              <motion.div
                key="countdown"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center gap-3 py-6"
              >
                <motion.div 
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center"
                >
                  <span className="text-3xl font-bold text-primary">{countdown}</span>
                </motion.div>
                <p className="text-sm text-muted-foreground text-center">
                  Call from <strong>{selectedProfile?.name}</strong> in {countdown} seconds
                </p>
                <Button variant="secondary" onClick={handleEndCall}>
                  Cancel
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="trigger"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Button
                  onClick={handleTriggerCall}
                  disabled={!selectedProfile}
                  className="w-full h-14 text-lg bg-success hover:bg-success/90 text-success-foreground"
                >
                  <Phone className="w-5 h-5 mr-2" />
                  {selectedProfile 
                    ? `Call from ${selectedProfile.name} (${selectedProfile.delay}s)` 
                    : 'Select a caller below'}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Caller Profiles */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Caller Profiles</h3>
            <Button variant="ghost" size="sm" className="gap-1">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>

          <div className="flex flex-col gap-3">
            {defaultProfiles.map((profile) => (
              <CallerProfileCard
                key={profile.id}
                profile={profile}
                isSelected={selectedProfile?.id === profile.id}
                onSelect={() => setSelectedProfile(profile)}
              />
            ))}
          </div>
        </div>

        {/* Features Info */}
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-primary" />
            Voice Features
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              Voice responses in 9 Indian languages
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              Natural conversation flow with pauses
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              Vibration alert for incoming call
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              Speaker mode for others to hear
            </li>
          </ul>
        </motion.div>

        {/* Tips */}
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Settings className="w-4 h-4 text-muted-foreground" />
            Tips
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              Turn on speaker so others can hear the voice
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              React naturally to the conversation
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">-</span>
              Use shorter delays for quick escapes
            </li>
          </ul>
        </motion.div>
      </motion.div>
    </>
  )
}
