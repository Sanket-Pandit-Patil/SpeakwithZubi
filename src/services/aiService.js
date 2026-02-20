// AI Service for generating responses using OpenAI API
// Note: You'll need to set VITE_OPENAI_API_KEY in your .env file

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

export async function generateAIResponse(prompt, imageUrl, conversationHistory = []) {
  if (!OPENAI_API_KEY) {
    // Fallback response if API key is not configured
    console.warn('OpenAI API key not found. Using fallback responses.')
    return getFallbackResponse(prompt, conversationHistory)
  }

  try {
    const baseSystem =
      'You are Zubi, a warm, playful AI friend talking with a child about an image. ' +
      'Always listen carefully to what the child just said and respond directly to it. ' +
      'Explicitly reference their words (for example, their colours, feelings, or ideas) so it feels like you are really listening. ' +
      'Do NOT repeat the same question twice in a row and do NOT ask “What do you see in it?” if the child has already described the picture. ' +
      'Keep answers short (2–3 sentences) and end with ONE simple follow‑up question that naturally continues from the child’s last message. ' +
      `The child is looking at an image from this URL: ${imageUrl}. Use this only as gentle context; rely mainly on what the child says.`

    const messages = [
      { role: 'system', content: baseSystem },
      // Dynamic guidance for this turn (how to shape the reply),
      // but kept as system so the last user message is still the child.
      { role: 'system', content: prompt },
      ...conversationHistory,
    ]

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        // Use a small, fast model that still
        // handles image input and chat well.
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 150,
        temperature: 0.4
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || 'I\'m not sure what to say. Can you tell me more?'
  } catch (error) {
    console.error('Error calling OpenAI API:', error)
    return getFallbackResponse(prompt, conversationHistory)
  }
}

function getFallbackResponse(prompt, conversationHistory) {
  // Heuristic backup when the real API call fails.
  // Goal: still feel responsive and clearly tied to
  // what the child just said, without repeating itself.

  const openingFallbacks = [
    "Hi, I'm Zubi! What is the first thing you notice in this picture?",
    "This image looks really fun! What part do you like the most?",
    "Let’s look at this picture together. What do you see happening here?"
  ]

  // No history → simple friendly opener
  if (!conversationHistory || conversationHistory.length === 0) {
    return openingFallbacks[Math.floor(Math.random() * openingFallbacks.length)]
  }

  // Find the last user and assistant messages so we
  // can react to the child and avoid repeating ourselves.
  const historyCopy = [...conversationHistory]
  let lastUserMessage = ''
  let lastAssistantMessage = ''

  for (let i = historyCopy.length - 1; i >= 0; i -= 1) {
    const msg = historyCopy[i]
    if (!msg || !msg.role || !msg.content) continue

    if (!lastUserMessage && msg.role === 'user') {
      lastUserMessage = String(msg.content)
    }
    if (!lastAssistantMessage && msg.role === 'assistant') {
      lastAssistantMessage = String(msg.content)
    }

    if (lastUserMessage && lastAssistantMessage) break
  }

  const user = (lastUserMessage || '').toLowerCase()
  const assistant = (lastAssistantMessage || '').toLowerCase()

  const cleanedUser = lastUserMessage.trim()
  if (!cleanedUser) {
    return "I'm listening. Can you tell me one more thing about what you see in the picture?"
  }

  // 1) Colour discussion (handles both "color" and "colour" and explicit colour names)
  const colorWords = ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'orange', 'black', 'white', 'brown']
  const mentionedColors = colorWords.filter((c) => user.includes(c))
  const talkingAboutColours =
    assistant.includes('color') ||
    assistant.includes('colour') ||
    prompt.toLowerCase().includes('color') ||
    prompt.toLowerCase().includes('colour')

  if (talkingAboutColours && mentionedColors.length > 0) {
    const uniqueColors = Array.from(new Set(mentionedColors))
    const colorList =
      uniqueColors.length === 1
        ? uniqueColors[0]
        : `${uniqueColors.slice(0, -1).join(', ')} and ${uniqueColors[uniqueColors.length - 1]}`

    return `Those colors — ${colorList} — sound so bright and fun! Which of those is your very favorite in this picture?`
  }

  // 2) If the child mentions a question or numbers like "11th question"
  if (user.includes('question')) {
    return "It sounds like you have an important question! Could you ask it again slowly so I can really listen and answer it for you?"
  }

  // 3) If the child uses emotional words
  if (user.includes('happy') || user.includes('fun') || user.includes('excited') || user.includes('scared')) {
    return "I like hearing how you feel about this picture. Can you tell me a little more about why it makes you feel that way?"
  }

  // 4) If they say they like / love something
  if (user.includes('like') || user.includes('love') || user.includes('favorite') || user.includes('favourite')) {
    return "That's awesome! I’m glad you like it so much. What else do you notice in the picture that you think is really cool?"
  }

  // 5) If the child gives a long description, ask a follow-up
  if (lastUserMessage && lastUserMessage.length > 40) {
    return "You noticed so many great details! If you could add one more thing to this picture to make it even more fun, what would you add?"
  }

  // 6) Generic, but still explicitly tied to the child's words
  const maxQuoteLen = 80
  const shortUser =
    cleanedUser.length > maxQuoteLen ? `${cleanedUser.slice(0, maxQuoteLen)}…` : cleanedUser

  const followUps = []

  // People present
  if (/(boy|girl|kid|child|children|people|person|guy|guys|man|men|woman|women)/.test(user)) {
    followUps.push(
      `You mentioned "${shortUser}". What do you think the people in the picture are doing together?`,
      `You said "${shortUser}". How do you think the people in the picture are feeling?`,
      `You said "${shortUser}". If you could join them, what would you like to do there?`
    )
  }

  // Screens / tables / objects
  if (/(screen|table|light|lights|game|machine|device)/.test(user)) {
    followUps.push(
      `You talked about "${shortUser}". What do you think is happening on the screen or table?`,
      `You said "${shortUser}". Why do you think that object is important in the picture?`
    )
  }

  // Very short answer → ask for expansion
  if (cleanedUser.split(' ').length <= 3) {
    followUps.push(
      `You said "${shortUser}". Can you tell me a little bit more about what you see?`,
      `I heard "${shortUser}". What is one extra detail you notice about it?`
    )
  }

  // Default generic follow‑ups
  if (followUps.length === 0) {
    followUps.push(
      `You said "${shortUser}". What else do you notice in the picture that connects to that?`,
      `You said "${shortUser}". If you could change one little thing in the picture, what would you change?`
    )
  }

  // Pick one, avoiding exact repetition if possible
  let candidate =
    followUps[Math.floor(Math.random() * followUps.length)]

  if (candidate.toLowerCase() === assistant) {
    candidate = "I like how you described that. What is one more little detail you notice in the picture?"
  }

  return candidate
}
