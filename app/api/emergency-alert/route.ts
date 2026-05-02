import { NextRequest, NextResponse } from 'next/server'

// This API route handles automatic emergency alerts via SMS using Fast2SMS

interface Contact {
  name: string
  phone: string
}

interface AlertRequest {
  contacts?: Contact[]
  guardianPhone?: string
  guardianName?: string
  userName: string
  location: {
    lat: number
    lng: number
    address?: string
  } | null
  triggerType?: 'voice_keyword' | 'sos' | 'gesture'
}

function formatPhoneForFast2SMS(phone: string): string {
  // Remove all non-numeric characters except +
  let cleaned = phone.replace(/[^\d]/g, '')
  
  // Remove country code if present (91 for India)
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.substring(2)
  }
  
  // Fast2SMS expects 10-digit Indian mobile numbers
  return cleaned
}

function formatMessage(data: AlertRequest): string {
  let mapLink = ''
  
  if (data.location) {
    mapLink = `https://maps.google.com/?q=${data.location.lat},${data.location.lng}`
  }
  
  const triggerInfo = data.triggerType === 'voice_keyword' 
    ? 'Code word repeated!' 
    : data.triggerType === 'gesture'
      ? 'Emergency gesture!'
      : 'SOS pressed!'
  
  // Keep message short for SMS (Fast2SMS has character limits)
  return `EMERGENCY! ${data.userName} needs help. ${triggerInfo} Location: ${mapLink || 'Unknown'}. Please respond immediately! -Abhaya App`
}

async function sendViaTwilio(
  contacts: Contact[], 
  message: string
): Promise<{ success: boolean; results: { name: string; success: boolean; error?: string }[] }> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const fromNumber = process.env.TWILIO_PHONE_NUMBER
  
  if (!accountSid?.startsWith('AC') || !authToken || !fromNumber) {
    return { success: false, results: [] }
  }
  
  const twilio = (await import('twilio')).default
  const client = twilio(accountSid, authToken)
  const results: { name: string; success: boolean; error?: string }[] = []
  
  for (const contact of contacts) {
    try {
      let toNumber = contact.phone.replace(/[^\d+]/g, '')
      if (!toNumber.startsWith('+')) {
        toNumber = toNumber.length === 10 ? '+91' + toNumber : '+' + toNumber
      }
      
      await client.messages.create({
        body: message,
        from: fromNumber,
        to: toNumber
      })
      
      results.push({ name: contact.name, success: true })
    } catch (error) {
      results.push({ 
        name: contact.name, 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      })
    }
  }
  
  return { success: results.some(r => r.success), results }
}

async function sendViaFast2SMS(
  contacts: Contact[], 
  message: string
): Promise<{ success: boolean; results: { name: string; success: boolean; error?: string }[] }> {
  const apiKey = process.env.FAST2SMS_API_KEY
  
  if (!apiKey) {
    return { success: false, results: [] }
  }
  
  const results: { name: string; success: boolean; error?: string }[] = []
  
  // Format all phone numbers
  const phoneNumbers = contacts.map(c => formatPhoneForFast2SMS(c.phone)).join(',')
  
  try {
    const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        'authorization': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        route: 'q', // Quick SMS route (for transactional)
        message: message,
        language: 'english',
        flash: 0,
        numbers: phoneNumbers
      })
    })
    
    const data = await response.json()
    console.log('[Fast2SMS] Response:', JSON.stringify(data))
    
    if (data.return === true || data.status_code === 200) {
      // Success - mark all contacts as sent
      contacts.forEach(contact => {
        results.push({ name: contact.name, success: true })
      })
      return { success: true, results }
    } else {
      // Failed
      contacts.forEach(contact => {
        results.push({ 
          name: contact.name, 
          success: false, 
          error: data.message || 'Fast2SMS error' 
        })
      })
      return { success: false, results }
    }
  } catch (error) {
    console.error('[Fast2SMS] Error:', error)
    contacts.forEach(contact => {
      results.push({ 
        name: contact.name, 
        success: false, 
        error: error instanceof Error ? error.message : 'Network error' 
      })
    })
    return { success: false, results }
  }
}

export async function POST(req: NextRequest) {
  try {
    const data: AlertRequest = await req.json()
    const message = formatMessage(data)
    
    // Build list of contacts to alert
    const contactsToAlert: Contact[] = []
    
    if (data.contacts && data.contacts.length > 0) {
      contactsToAlert.push(...data.contacts)
    } else if (data.guardianPhone) {
      contactsToAlert.push({
        name: data.guardianName || 'Guardian',
        phone: data.guardianPhone
      })
    }
    
    if (contactsToAlert.length === 0) {
      return NextResponse.json({
        success: false,
        smsSent: false,
        message: 'No emergency contacts provided'
      }, { status: 400 })
    }
    
    console.log('[Emergency Alert] Attempting to send SMS to:', contactsToAlert.map(c => c.name).join(', '))
    console.log('[Emergency Alert] Message:', message)
    
    // Try Fast2SMS first (primary for India)
    const fast2smsKey = process.env.FAST2SMS_API_KEY
    const twilioSid = process.env.TWILIO_ACCOUNT_SID
    
    let result: { success: boolean; results: { name: string; success: boolean; error?: string }[] }
    let provider = ''
    
    if (fast2smsKey) {
      console.log('[Emergency Alert] Using Fast2SMS...')
      provider = 'Fast2SMS'
      result = await sendViaFast2SMS(contactsToAlert, message)
    } else if (twilioSid?.startsWith('AC')) {
      console.log('[Emergency Alert] Using Twilio...')
      provider = 'Twilio'
      result = await sendViaTwilio(contactsToAlert, message)
    } else {
      // No SMS provider configured - simulate
      console.log('[Emergency Alert] No SMS provider configured, simulating...')
      console.log('[Emergency Alert] Would send to:', contactsToAlert.map(c => `${c.name}: ${c.phone}`).join(', '))
      
      await new Promise(resolve => setTimeout(resolve, 500))
      
      return NextResponse.json({
        success: true,
        smsSent: true,
        simulated: true,
        contactsAlerted: contactsToAlert.length,
        message: `Alert simulated for ${contactsToAlert.length} contact(s). Add FAST2SMS_API_KEY to send real SMS.`,
        timestamp: new Date().toISOString()
      })
    }
    
    const successCount = result.results.filter(r => r.success).length
    
    return NextResponse.json({
      success: result.success,
      smsSent: result.success,
      provider,
      contactsAlerted: successCount,
      totalContacts: contactsToAlert.length,
      results: result.results,
      message: result.success 
        ? `SMS sent via ${provider} to ${successCount} contact(s)` 
        : `Failed to send SMS: ${result.results[0]?.error || 'Unknown error'}`,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('[Emergency Alert] Error:', error)
    return NextResponse.json({
      success: false,
      smsSent: false,
      message: 'Failed to send alert',
      error: String(error)
    }, { status: 500 })
  }
}
