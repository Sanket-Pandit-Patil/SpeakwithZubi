// Speech Service for Text-to-Speech and Speech-to-Text

let recognition = null
let isListening = false

// Initialize Speech Recognition
function initSpeechRecognition() {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    // Create new instance if needed or reuse existing
    if (!recognition) {
      recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'
    }
    
    return true
  }
  return false
}

// Listen to speech and return transcript
export function listenToSpeech(onResult, onEnd) {
  // Create a new recognition instance each time to avoid conflicts
  if (!initSpeechRecognition()) {
    console.warn('Speech recognition not supported in this browser')
    // Fallback: simulate listening for demo purposes
    setTimeout(() => {
      onResult('Hello, I like this picture!')
      if (onEnd) onEnd()
    }, 2000)
    return
  }

  // Stop any existing recognition first
  if (isListening) {
    try {
      recognition.stop()
    } catch (e) {
      // Ignore errors when stopping
    }
  }

  // Remove old event listeners by creating a new instance
  recognition = null
  if (!initSpeechRecognition()) {
    if (onEnd) onEnd()
    return
  }

  recognition.onresult = (event) => {
    isListening = false
    const transcript = event.results[0][0].transcript
    onResult(transcript)
    // onEnd will be called after onresult
  }

  recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error)
    isListening = false
    
    if (event.error === 'no-speech') {
      // No speech detected, this is normal - will restart via onEnd
      onResult('')
    } else if (event.error === 'aborted') {
      // Recognition was stopped intentionally, don't restart
      return
    } else if (event.error === 'not-allowed') {
      console.error('Microphone permission denied')
      if (onEnd) onEnd()
    } else {
      // Other errors - will try to restart via onEnd
      if (onEnd) onEnd()
    }
  }

  recognition.onend = () => {
    isListening = false
    if (onEnd) {
      // Small delay before calling onEnd to ensure state is updated
      setTimeout(() => {
        onEnd()
      }, 100)
    }
  }

  try {
    isListening = true
    recognition.start()
  } catch (error) {
    isListening = false
    // Recognition might already be running
    if (error.message && (error.message.includes('already started') || error.message.includes('started'))) {
      // Try to stop and restart
      try {
        recognition.stop()
      } catch (e) {
        // Ignore stop errors
      }
      setTimeout(() => {
        try {
          isListening = true
          recognition.start()
        } catch (e) {
          console.error('Error restarting speech recognition:', e)
          isListening = false
          if (onEnd) onEnd()
        }
      }, 200)
    } else {
      console.error('Error starting speech recognition:', error)
      if (onEnd) onEnd()
    }
  }
}

// Stop listening function
export function stopListening() {
  if (recognition && isListening) {
    try {
      recognition.stop()
      isListening = false
    } catch (e) {
      // Ignore errors
    }
  }
}

// Speak text using Web Speech API
export function speakText(text, onEnd) {
  if ('speechSynthesis' in window) {
    // Stop any ongoing speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Configure voice settings for child-friendly speech
    utterance.rate = 0.9 // Slightly slower for children
    utterance.pitch = 1.1 // Slightly higher pitch
    utterance.volume = 1.0

    // Try to use a friendly voice
    const voices = window.speechSynthesis.getVoices()
    const preferredVoices = voices.filter(voice => 
      voice.name.includes('Google') || 
      voice.name.includes('Microsoft') ||
      voice.lang.startsWith('en')
    )
    
    if (preferredVoices.length > 0) {
      utterance.voice = preferredVoices[0]
    }

    utterance.onend = () => {
      if (onEnd) onEnd()
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event)
      if (onEnd) onEnd()
    }

    window.speechSynthesis.speak(utterance)
  } else {
    console.warn('Speech synthesis not supported in this browser')
    // Fallback: just call onEnd after a delay
    setTimeout(() => {
      if (onEnd) onEnd()
    }, 2000)
  }
}

// Load voices when available
if ('speechSynthesis' in window) {
  // Chrome loads voices asynchronously
  if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {
      // Voices loaded
    }
  }
}
