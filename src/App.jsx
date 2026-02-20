import { useState, useEffect, useRef } from 'react'
import './App.css'
import ConversationInterface from './components/ConversationInterface'
import ImageDisplay from './components/ImageDisplay'
import { useConversation } from './hooks/useConversation'

// Sample child-friendly image URL - replace with your own
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&q=80'

function App() {
  const [imageUrl, setImageUrl] = useState(DEFAULT_IMAGE)
  const [conversationStarted, setConversationStarted] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(60)
  const timerRef = useRef(null)

  const {
    messages,
    isListening,
    isSpeaking,
    startConversation,
    stopConversation,
    sendMessage,
    setManualListening
  } = useConversation(imageUrl)

  useEffect(() => {
    if (conversationStarted && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            stopConversation()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [conversationStarted, timeRemaining, stopConversation])

  const handleStartConversation = async () => {
    setConversationStarted(true)
    setTimeRemaining(60)
    await startConversation()
  }

  const handleStopConversation = () => {
    setConversationStarted(false)
    setTimeRemaining(60)
    stopConversation()
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎨 Speak with Zubi</h1>
        <p className="subtitle">Let's talk about this picture!</p>
      </header>

      <main className="app-main">
        <div className="image-section">
          <ImageDisplay 
            imageUrl={imageUrl} 
            isActive={conversationStarted}
            onImageChange={setImageUrl}
          />
        </div>

        <div className="conversation-section">
          <ConversationInterface
            messages={messages}
            isListening={isListening}
            isSpeaking={isSpeaking}
            conversationStarted={conversationStarted}
            timeRemaining={timeRemaining}
            onStart={handleStartConversation}
            onStop={handleStopConversation}
            onSendMessage={sendMessage}
            setManualListening={setManualListening}
          />
        </div>
      </main>
    </div>
  )
}

export default App
