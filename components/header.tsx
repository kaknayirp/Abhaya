'use client'

import { motion } from 'framer-motion'
import { Shield, Moon, Sun, Settings, LogOut, User } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { NotificationBar } from './notification-bar'

export function Header() {
  const { theme, setTheme } = useTheme()
  const { isListening, user, logout } = useAppStore()
  const [showMenu, setShowMenu] = useState(false)

  return (
    <header className="sticky top-0 z-40 glass border-b border-border/50">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <motion.div
            whileHover={{ rotate: 10 }}
            className="p-2 rounded-xl bg-primary/10"
          >
            <Shield className="w-6 h-6 text-primary" />
          </motion.div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Abhaya
            </h1>
            <p className="text-xs text-muted-foreground">Your Safety Companion</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isListening && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs"
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Listening
            </motion.div>
          )}

          <NotificationBar />

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl hover:bg-muted transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-muted-foreground" />
            ) : (
              <Moon className="w-5 h-5 text-muted-foreground" />
            )}
          </motion.button>

          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-xl hover:bg-muted transition-colors"
              aria-label="Profile"
            >
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
            </motion.button>

            {showMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 top-full mt-2 w-48 glass rounded-xl p-2 z-50 shadow-lg"
                >
                  <div className="px-3 py-2 border-b border-border mb-2">
                    <p className="font-medium text-sm">{user?.name || 'User'}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  
                  <button
                    onClick={() => {}}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  
                  <button
                    onClick={() => {
                      logout()
                      setShowMenu(false)
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
