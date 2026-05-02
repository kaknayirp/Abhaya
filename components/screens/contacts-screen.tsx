'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, Phone, Plus, Trash2, Edit2, Star, 
  MessageSquare, Bell, Shield, ChevronRight, X
} from 'lucide-react'
import { useAppStore, EmergencyContact } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

function ContactCard({ 
  contact, 
  onDelete,
  index 
}: { 
  contact: EmergencyContact
  onDelete: () => void
  index: number
}) {
  const isEmergency = contact.relationship === 'Emergency'

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "glass rounded-2xl p-4 transition-all",
        isEmergency && "border-destructive/30"
      )}
    >
      <div className="flex items-center gap-3">
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg",
          isEmergency 
            ? "bg-destructive/10 text-destructive" 
            : "bg-primary/10 text-primary"
        )}>
          {contact.name[0].toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold truncate">{contact.name}</h4>
            {isEmergency && (
              <Star className="w-4 h-4 text-destructive fill-destructive" />
            )}
          </div>
          <p className="text-sm text-muted-foreground">{contact.relationship}</p>
          <p className="text-xs text-muted-foreground">{contact.phone}</p>
        </div>

        <div className="flex items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="p-2 rounded-xl bg-success/10 text-success hover:bg-success/20 transition-colors"
            aria-label={`Call ${contact.name}`}
          >
            <Phone className="w-5 h-5" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            aria-label={`Message ${contact.name}`}
          >
            <MessageSquare className="w-5 h-5" />
          </motion.button>
          {!isEmergency && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={onDelete}
              className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              aria-label={`Delete ${contact.name}`}
            >
              <Trash2 className="w-5 h-5" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function AddContactModal({ 
  isOpen, 
  onClose,
  onAdd 
}: { 
  isOpen: boolean
  onClose: () => void
  onAdd: (contact: Omit<EmergencyContact, 'id' | 'autoAlert'>) => void
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [relationship, setRelationship] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    // Validate phone number
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      setError('Please enter a valid phone number')
      return
    }
    
    if (name && phone && relationship) {
      setIsSubmitting(true)
      // Simulate network delay for better UX feedback
      await new Promise(resolve => setTimeout(resolve, 300))
      onAdd({ name, phone, relationship })
      setName('')
      setPhone('')
      setRelationship('')
      setIsSubmitting(false)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card rounded-3xl p-6 shadow-2xl my-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Add Contact</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-muted-foreground">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
              className="w-full h-12 px-4 mt-1 rounded-xl bg-muted text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 XXXXX XXXXX"
              className="w-full h-12 px-4 mt-1 rounded-xl bg-muted text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Relationship</label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full h-12 px-4 mt-1 rounded-xl bg-muted text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              required
            >
              <option value="">Select relationship</option>
              <option value="Family">Family</option>
              <option value="Friend">Friend</option>
              <option value="Colleague">Colleague</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <Button type="submit" className="w-full h-12" disabled={isSubmitting || !name || !phone || !relationship}>
            {isSubmitting ? (
              <>
                <span className="animate-spin mr-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </span>
                Adding...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 mr-2" />
                Add Contact
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </motion.div>
  )
}

export function ContactsScreen() {
  const { emergencyContacts, addEmergencyContact, removeEmergencyContact } = useAppStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [autoAlert, setAutoAlert] = useState(true)
  const [showSuccess, setShowSuccess] = useState(false)

  const handleAddContact = (contact: Omit<EmergencyContact, 'id' | 'autoAlert'>) => {
    addEmergencyContact({
      ...contact,
      id: Date.now().toString(),
      autoAlert: true, // Enable auto alert by default for new contacts
    })
    // Show success message
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  return (
    <>
      <AnimatePresence>
        {isModalOpen && (
          <AddContactModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onAdd={handleAddContact}
          />
        )}
      </AnimatePresence>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-20 left-1/2 z-50 px-4 py-3 rounded-xl bg-success text-success-foreground shadow-lg flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Contact added successfully!
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col gap-6 px-4 pb-32 min-h-full overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Emergency Contacts</h2>
              <p className="text-sm text-muted-foreground">People who matter most</p>
            </div>
          </div>
          <Button
            size="icon"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>

        {/* Auto Alert Settings */}
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-destructive/10">
                <Bell className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold">Auto Alert</h3>
                <p className="text-xs text-muted-foreground">
                  Notify all contacts on SOS trigger
                </p>
              </div>
            </div>
            <Switch
              checked={autoAlert}
              onCheckedChange={setAutoAlert}
              aria-label="Toggle auto alert"
            />
          </div>
        </motion.div>

        {/* Emergency Helplines */}
        <motion.div
          className="glass rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Emergency Helplines
          </h3>
          <div className="space-y-2">
            <a
              href="tel:181"
              className="flex items-center justify-between p-3 rounded-xl bg-destructive/5 hover:bg-destructive/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="font-medium">Women Helpline</p>
                  <p className="text-sm text-destructive">181</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </a>
            <a
              href="tel:100"
              className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Police</p>
                  <p className="text-sm text-muted-foreground">100</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </a>
            <a
              href="tel:112"
              className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Emergency Services</p>
                  <p className="text-sm text-muted-foreground">112</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </a>
          </div>
        </motion.div>

        {/* Contacts List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Your Contacts</h3>
            <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted">
              {emergencyContacts.length} contacts
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <AnimatePresence>
              {emergencyContacts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Users className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h4 className="font-semibold mb-2">No contacts yet</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add your trusted contacts who will be notified in emergencies
                  </p>
                  <Button onClick={() => setIsModalOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Your First Contact
                  </Button>
                </motion.div>
              ) : (
                emergencyContacts.map((contact, index) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    index={index}
                    onDelete={() => removeEmergencyContact(contact.id)}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Spacer to ensure content doesn't hide behind floating button */}
        <div className="h-16" />

        {/* Floating Add Button - Always Visible */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center z-40"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Plus className="w-6 h-6" />
        </motion.button>
      </motion.div>
    </>
  )
}
