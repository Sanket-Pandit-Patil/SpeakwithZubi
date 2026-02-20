import { useState, useEffect, useRef } from 'react'
import './ConversationInterface.css'
import { listenToSpeech, stopListening } from '../services/speechService'

function ConversationInterface({
  messages,
  isListening,
  isSpeaking,
  conversationStarted,
  timeRemaining,
  onStart,
  onStop,
  onSendMessage,
  setManualListening
}) {
  const messagesEndRef = useRef(null)
  const [userInput, setUserInput] = useState('')
  const [isManualListening, setIsManualListening] = useState(false)

  // Sync manual listening state with parent
  useEffect(() => {
    if (setManualListening) {
      setManualListening(isManualListening)
    }
  }, [isManualListening, setManualListening])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (userInput.trim() && conversationStarted) {
      onSendMessage(userInput)
      setUserInput('')
    }
  }

  const handleVoiceInput = () => {
    if (!conversationStarted || isSpeaking || isManualListening) return

    setIsManualListening(true)
    
    listenToSpeech(
      (transcript) => {
        setIsManualListening(false)
        
        if (transcript.trim()) {
          onSendMessage(transcript)
        }
      },
      () => {
        setIsManualListening(false)
      }
    )
  }

  const stopVoiceInput = () => {
    setIsManualListening(false)
    stopListening()
  }

  return (
    <div className="conversation-interface">
      <div className="conversation-header">
        <h2>💬 Conversation</h2>
        {conversationStarted && (
          <div className="timer">
            <span className="timer-icon">⏱️</span>
            <span className="timer-text">{formatTime(timeRemaining)}</span>
          </div>
        )}
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <p>👋 Hi there! I'm Zubi!</p>
            <p>Click "Start Conversation" to begin talking about the picture!</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.role === 'assistant' ? 'assistant' : 'user'}`}
            >
              <div className="message-avatar">
                {msg.role === 'assistant' ? '🤖' : '👤'}
              </div>
              <div className="message-content">
                <p>{msg.content}</p>
                {msg.role === 'assistant' && isSpeaking && index === messages.length - 1 && (
                  <div className="speaking-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="conversation-controls">
        {!conversationStarted ? (
          <button
            className="start-button"
            onClick={onStart}
            disabled={isListening || isSpeaking}
          >
            🎤 Start Conversation
          </button>
        ) : (
          <>
            <div className="status-indicators">
              {(isListening || isManualListening) && (
                <div className="status-badge listening">
                  <span className="pulse-dot"></span>
                  {isManualListening ? 'Listening to you...' : 'Listening...'}
                </div>
              )}
              {isSpeaking && (
                <div className="status-badge speaking">
                  <span className="pulse-dot"></span>
                  Speaking...
                </div>
              )}
            </div>
            <div className="input-section">
              <form onSubmit={handleSubmit} className="input-form">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type your message..."
                  className="text-input"
                  disabled={isSpeaking || isManualListening}
                />
                <button
                  type="button"
                  className={`voice-button ${isManualListening ? 'active' : ''}`}
                  onClick={isManualListening ? stopVoiceInput : handleVoiceInput}
                  disabled={isSpeaking}
                  title={isManualListening ? 'Stop listening' : 'Click to speak'}
                >
                  {isManualListening ? '🛑' : '🎤'}
                </button>
                <button
                  type="submit"
                  className="send-button"
                  disabled={!userInput.trim() || isSpeaking || isManualListening}
                >
                  Send
                </button>
              </form>
              <p className="input-hint">
                💡 You can type or click the microphone to speak
              </p>
            </div>
            <button
              className="stop-button"
              onClick={onStop}
              disabled={isSpeaking}
            >
              Stop Conversation
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default ConversationInterface
