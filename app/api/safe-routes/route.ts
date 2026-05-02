import { streamText, convertToModelMessages, UIMessage } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const { origin, destination, currentAddress } = await req.json()

  const systemPrompt = `You are a women's safety navigation assistant. Given a user's origin and destination, suggest 3 safe routes with the following analysis for each:

IMPORTANT: Respond ONLY with valid JSON, no markdown or extra text.

For each route, analyze:
1. Safety score (0-100) based on:
   - Street lighting conditions
   - Police station proximity
   - Hospital proximity
   - CCTV coverage areas
   - Crowd density during typical hours
   - Recent safety incidents

2. Route characteristics:
   - Estimated duration (walking)
   - Estimated distance
   - Key safety highlights (e.g., "Well-lit main road", "Near police station", "24hr shops nearby")

Respond in this exact JSON format:
{
  "routes": [
    {
      "id": "1",
      "name": "Safest Route",
      "safetyScore": 92,
      "duration": "18 min",
      "distance": "2.4 km",
      "highlights": ["Well-lit streets", "2 Police stations", "CCTV coverage", "24hr shops"],
      "recommended": true,
      "reasoning": "Brief explanation of why this route is safest"
    },
    {
      "id": "2",
      "name": "Fastest Route", 
      "safetyScore": 68,
      "duration": "12 min",
      "distance": "1.8 km",
      "highlights": ["Direct path", "Moderate lighting", "1 Hospital nearby"],
      "recommended": false,
      "reasoning": "Brief explanation"
    },
    {
      "id": "3",
      "name": "Main Road Route",
      "safetyScore": 85,
      "duration": "15 min", 
      "distance": "2.1 km",
      "highlights": ["Heavy traffic", "Metro station", "Shopping area"],
      "recommended": false,
      "reasoning": "Brief explanation"
    }
  ],
  "safetyTips": [
    "Share your live location with a trusted contact",
    "Keep your phone charged"
  ]
}

Always mark exactly one route as recommended (the safest one).
Tailor the analysis to Indian cities and common safety infrastructure.`

  const messages: UIMessage[] = [
    {
      id: '1',
      role: 'user',
      parts: [
        {
          type: 'text',
          text: `I need to travel from ${currentAddress || origin} to ${destination}. Please suggest safe routes for me. Consider it's a typical urban area in India.`,
        },
      ],
    },
  ]

  const result = streamText({
    model: 'openai/gpt-4o-mini',
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse()
}
