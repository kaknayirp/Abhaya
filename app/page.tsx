'use client'

import { AnimatePresence } from 'framer-motion'
import { Header } from '@/components/header'
import { BottomNav } from '@/components/bottom-nav'
import { HomeScreen } from '@/components/screens/home-screen'
import { MapScreen } from '@/components/screens/map-screen'
import { FakeCallScreen } from '@/components/screens/fakecall-screen'
import { EvidenceScreen } from '@/components/screens/evidence-screen'
import { ContactsScreen } from '@/components/screens/contacts-screen'
import { SupportScreen } from '@/components/screens/support-screen'
import { MentalHealthScreen } from '@/components/screens/mental-health-screen'
import { ChatScreen } from '@/components/screens/chat-screen'
import { AnalyzeScreen } from '@/components/screens/analyze-screen'
import { AuthScreen } from '@/components/screens/auth-screen'
import { useAppStore } from '@/lib/store'

export default function SafetyApp() {
  const { activeTab, isAuthenticated } = useAppStore()

  // Show auth screen if not authenticated
  if (!isAuthenticated) {
    return <AuthScreen />
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen key="home" />
      case 'map':
        return <MapScreen key="map" />
      case 'fakecall':
        return <FakeCallScreen key="fakecall" />
      case 'locker':
        return <EvidenceScreen key="locker" />
      case 'contacts':
        return <ContactsScreen key="contacts" />
      case 'support':
        return <SupportScreen key="support" />
      case 'mental':
        return <MentalHealthScreen key="mental" />
      case 'analyze':
        return <AnalyzeScreen key="analyze" />
      default:
        return <HomeScreen key="home" />
    }
  }

  return (
    <main className="min-h-screen gradient-bg">
      <Header />
      <div className="max-w-lg mx-auto">
        <AnimatePresence mode="wait">
          {renderScreen()}
        </AnimatePresence>
      </div>
      <BottomNav />
    </main>
  )
}
