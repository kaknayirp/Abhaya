import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SafetyStatus = 'safe' | 'moderate' | 'risky'

export interface EmergencyContact {
  id: string
  name: string
  phone: string
  relationship: string
  autoAlert: boolean
}

export interface Incident {
  id: string
  type: string
  location: string
  time: string
  description: string
  severity: SafetyStatus
}

export interface Recording {
  id: string
  type: 'audio' | 'video'
  timestamp: string
  duration: string
  size: string
  isLocked: boolean
  blobUrl?: string // URL to play back the recording
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  guardianPhone: string // Guardian's phone number for emergency alerts
  guardianName: string  // Guardian's name
  codeWords: string[]
  gestureEnabled: boolean
  selectedGesture: 'shake' | 'volumePress' | 'triplePress' | null
  language: string // Regional language code like 'hi-IN', 'ta-IN', etc.
}

export type LanguageCode = 
  | 'en-IN' 
  | 'hi-IN' 
  | 'ta-IN' 
  | 'te-IN' 
  | 'bn-IN' 
  | 'mr-IN' 
  | 'gu-IN' 
  | 'kn-IN' 
  | 'ml-IN'

export const languageOptions: { code: LanguageCode; name: string; nativeName: string }[] = [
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

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface AppState {
  // Auth
  isAuthenticated: boolean
  user: User | null
  setUser: (user: User | null) => void
  login: (user: User) => void
  logout: () => void
  
  // Location
  currentLocation: { lat: number; lng: number; address?: string } | null
  setCurrentLocation: (location: { lat: number; lng: number; address?: string } | null) => void
  isLocationSharing: boolean
  toggleLocationSharing: () => void
  isLoadingLocation: boolean
  setLoadingLocation: (loading: boolean) => void
  
  // Safety
  safetyStatus: SafetyStatus
  setSafetyStatus: (status: SafetyStatus) => void
  
  // SOS
  isSosActive: boolean
  triggerSos: () => void
  cancelSos: () => void
  
  // Voice
  isListening: boolean
  setListening: (listening: boolean) => void
  alwaysListening: boolean
  setAlwaysListening: (always: boolean) => void
  detectedWord: string | null
  setDetectedWord: (word: string | null) => void
  keywordCounts: Record<string, { count: number; timestamps: number[] }>
  incrementKeywordCount: (keyword: string) => number
  resetKeywordCounts: () => void
  
  // Fake Call
  isFakeCallActive: boolean
  triggerFakeCall: () => void
  endFakeCall: () => void
  
  // Emergency Contacts
  emergencyContacts: EmergencyContact[]
  addEmergencyContact: (contact: EmergencyContact) => void
  removeEmergencyContact: (id: string) => void
  updateEmergencyContact: (id: string, contact: Partial<EmergencyContact>) => void
  
  // Incidents
  incidents: Incident[]
  
  // Recordings
  recordings: Recording[]
  isRecording: boolean
  recordingType: 'audio' | 'video' | null
  startRecording: () => void
  stopRecording: () => void
  addRecording: (recording: Recording) => void
  deleteRecording: (id: string) => void
  
  // Navigation
  activeTab: string
  setActiveTab: (tab: string) => void
  
  // Chatbot
  chatMessages: ChatMessage[]
  addChatMessage: (message: ChatMessage) => void
  clearChat: () => void
  
  // Situation Analysis
  currentSituation: string | null
  setCurrentSituation: (situation: string | null) => void
  
  // Alert sent tracking
  alertsSent: boolean
  setAlertsSent: (sent: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      isAuthenticated: false,
      user: null,
      setUser: (user) => set({ user }),
      login: (user) => set({ isAuthenticated: true, user }),
      logout: () => set({ isAuthenticated: false, user: null }),
      
      // Location - Default to null, will get from geolocation
      currentLocation: null,
      setCurrentLocation: (location) => set({ currentLocation: location }),
      isLocationSharing: false,
      toggleLocationSharing: () => set((state) => ({ isLocationSharing: !state.isLocationSharing })),
      isLoadingLocation: false,
      setLoadingLocation: (loading) => set({ isLoadingLocation: loading }),
      
      // Safety
      safetyStatus: 'safe',
      setSafetyStatus: (status) => set({ safetyStatus: status }),
      
      // SOS
      isSosActive: false,
      triggerSos: () => set({ isSosActive: true, isRecording: true, alertsSent: true }),
      cancelSos: () => set({ isSosActive: false, isRecording: false }),
      
      // Voice
      isListening: false,
      setListening: (listening) => set({ isListening: listening }),
      alwaysListening: true, // Default to always on
      setAlwaysListening: (always) => set({ alwaysListening: always, isListening: always }),
      detectedWord: null,
      setDetectedWord: (word) => set({ detectedWord: word }),
      keywordCounts: {},
      incrementKeywordCount: (keyword) => {
        let newCount = 0
        set((state) => {
          const now = Date.now()
          const existing = state.keywordCounts[keyword] || { count: 0, timestamps: [] }
          // Keep only timestamps from last 60 seconds
          const recentTimestamps = existing.timestamps.filter(t => now - t < 60000)
          recentTimestamps.push(now)
          newCount = recentTimestamps.length
          return {
            keywordCounts: {
              ...state.keywordCounts,
              [keyword]: { count: newCount, timestamps: recentTimestamps }
            }
          }
        })
        return newCount
      },
      resetKeywordCounts: () => set({ keywordCounts: {} }),
      
      // Fake Call
      isFakeCallActive: false,
      triggerFakeCall: () => set({ isFakeCallActive: true }),
      endFakeCall: () => set({ isFakeCallActive: false }),
      
      // Emergency Contacts
      emergencyContacts: [
        { id: '1', name: 'Mom', phone: '+91 98765 43210', relationship: 'Mother', autoAlert: true },
        { id: '2', name: 'Dad', phone: '+91 98765 43211', relationship: 'Father', autoAlert: true },
        { id: '3', name: 'Women Helpline', phone: '181', relationship: 'Emergency', autoAlert: false },
      ],
      addEmergencyContact: (contact) => 
        set((state) => ({ emergencyContacts: [...state.emergencyContacts, contact] })),
      removeEmergencyContact: (id) => 
        set((state) => ({ emergencyContacts: state.emergencyContacts.filter((c) => c.id !== id) })),
      updateEmergencyContact: (id, updates) =>
        set((state) => ({
          emergencyContacts: state.emergencyContacts.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      
      // Incidents
      incidents: [
        {
          id: '1',
          type: 'Harassment',
          location: 'Andheri Station',
          time: '2 hours ago',
          description: 'Verbal harassment reported near platform 3',
          severity: 'moderate',
        },
        {
          id: '2',
          type: 'Poor Lighting',
          location: 'Bandra Link Road',
          time: '5 hours ago',
          description: 'Street lights not working for 3 days',
          severity: 'moderate',
        },
        {
          id: '3',
          type: 'Safe Zone',
          location: 'Phoenix Mall',
          time: '1 day ago',
          description: 'Well-lit area with security presence',
          severity: 'safe',
        },
      ],
      
      // Recordings
      recordings: [],
      isRecording: false,
      recordingType: null,
      startRecording: () => set({ isRecording: true }),
      stopRecording: () => set({ isRecording: false, recordingType: null }),
      addRecording: (recording) => 
        set((state) => ({ recordings: [recording, ...state.recordings] })),
      deleteRecording: (id) =>
        set((state) => ({ recordings: state.recordings.filter(r => r.id !== id) })),
      
      // Navigation
      activeTab: 'home',
      setActiveTab: (tab) => set({ activeTab: tab }),
      
      // Chatbot
      chatMessages: [],
      addChatMessage: (message) =>
        set((state) => ({ chatMessages: [...state.chatMessages, message] })),
      clearChat: () => set({ chatMessages: [] }),
      
      // Situation
      currentSituation: null,
      setCurrentSituation: (situation) => set({ currentSituation: situation }),
      
      // Alerts
      alertsSent: false,
      setAlertsSent: (sent) => set({ alertsSent: sent }),
    }),
    {
      name: 'abhaya-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        emergencyContacts: state.emergencyContacts,
        recordings: state.recordings,
        alwaysListening: state.alwaysListening,
      }),
    }
  )
)
