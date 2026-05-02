// Utility for sending emergency alerts to guardian via SMS and WhatsApp

export interface GuardianAlertParams {
  guardianPhone: string
  guardianName: string
  userName: string
  location: {
    lat: number
    lng: number
    address?: string
  } | null
}

export interface AlertResult {
  success: boolean
  smsSent: boolean
  whatsappSent: boolean
  message: string
  fallbackOpened?: boolean
}

export function formatPhoneForWhatsApp(phone: string): string {
  // Remove all non-numeric characters except +
  let cleaned = phone.replace(/[^\d+]/g, '')
  // If starts with +, remove it for WhatsApp URL
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1)
  }
  // If it's an Indian number without country code, add 91
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned
  }
  return cleaned
}

export function generateEmergencyMessage(params: GuardianAlertParams): string {
  const { userName, location } = params
  const timestamp = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
  
  let locationText = 'Location unavailable'
  let mapLink = ''
  
  if (location) {
    mapLink = `https://maps.google.com/?q=${location.lat},${location.lng}`
    locationText = location.address 
      ? `${location.address}\n${mapLink}`
      : mapLink
  }
  
  return `🚨 EMERGENCY ALERT 🚨

${userName} needs help immediately!

📍 Location:
${locationText}

🕐 Time: ${timestamp}

⚠️ This is an automated SOS alert from Abhaya Safety App. Please call or reach out immediately.`
}

// Main function that sends alert automatically via API
export async function sendGuardianAlert(params: GuardianAlertParams): Promise<AlertResult> {
  const { guardianPhone, guardianName, userName, location } = params
  
  try {
    // Call the API to send automatic SMS and WhatsApp
    const response = await fetch('/api/emergency-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guardianPhone,
        guardianName,
        userName,
        location
      })
    })
    
    const result = await response.json()
    
    if (result.success) {
      return {
        success: true,
        smsSent: result.smsSent,
        whatsappSent: result.whatsappSent,
        message: `Alert automatically sent to ${guardianName}!`
      }
    } else {
      // API failed, try fallback
      return await sendFallbackAlert(params)
    }
  } catch (error) {
    console.error('API alert failed, using fallback:', error)
    return await sendFallbackAlert(params)
  }
}

// Fallback function that opens messaging apps (requires user to press send)
async function sendFallbackAlert(params: GuardianAlertParams): Promise<AlertResult> {
  const { guardianPhone, guardianName } = params
  const message = generateEmergencyMessage(params)
  const encodedMessage = encodeURIComponent(message)
  const whatsappPhone = formatPhoneForWhatsApp(guardianPhone)
  
  let fallbackOpened = false
  
  // Try to open WhatsApp with pre-filled message
  try {
    const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodedMessage}`
    const win = window.open(whatsappUrl, '_blank')
    if (win) fallbackOpened = true
  } catch (error) {
    console.error('WhatsApp fallback failed:', error)
  }
  
  // Also try SMS
  if (!fallbackOpened) {
    try {
      const smsUrl = `sms:${guardianPhone}?body=${encodedMessage}`
      window.location.href = smsUrl
      fallbackOpened = true
    } catch (error) {
      console.error('SMS fallback failed:', error)
    }
  }
  
  return {
    success: fallbackOpened,
    smsSent: false,
    whatsappSent: false,
    message: fallbackOpened 
      ? `Opening messaging app for ${guardianName}...`
      : 'Could not send alert. Please call for help.',
    fallbackOpened
  }
}

// Function for opening both SMS and WhatsApp options manually
export function openAlertOptions(params: GuardianAlertParams): void {
  const { guardianPhone } = params
  const message = generateEmergencyMessage(params)
  const encodedMessage = encodeURIComponent(message)
  const whatsappPhone = formatPhoneForWhatsApp(guardianPhone)
  
  // Open WhatsApp
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodedMessage}`
  window.open(whatsappUrl, '_blank')
  
  // Small delay then open SMS as well
  setTimeout(() => {
    const smsUrl = `sms:${guardianPhone}?body=${encodedMessage}`
    window.location.href = smsUrl
  }, 500)
}
