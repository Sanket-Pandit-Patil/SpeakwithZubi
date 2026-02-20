import { useState, useRef, useCallback, useEffect } from 'react'
import { generateAIResponse } from '../services/aiService'
import { speakText, listenToSpeech, stopListening } from '../services/speechService'

export function useConversation(imageUrl) {
  const [messages, setMessages] = useState([])
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const recognitionRef = useRef(null)
  const conversationActiveRef = useRef(false)
  const messagesRef = useRef([])
  
  // Keep messagesRef in sync with messages state
  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const startListeningRef = useRef(null)

  const handleAIResponse = useCallback(async (userMessage) => {
    if (!conversationActiveRef.current) return

    setIsSpeaking(true)
    
    // Get current messages for context using ref
    const conversationHistory = messagesRef.current.map(msg => ({
      role: msg.role,
      content: msg.content
    }))
    
    conversationHistory.push({
      role: 'user',
      content: userMessage
    })

    try {
      const prompt =
        `We are in the middle of a conversation about an image. ` +
        `The child just said: "${userMessage}". ` +
        `Reply as Zubi, their friendly AI friend. ` +
        `Directly build on what the child said (repeat important words like their colours or ideas) ` +
        `and then ask ONE simple follow-up question that naturally continues the same topic.`
      
      const aiResponse = await generateAIResponse(prompt, imageUrl, conversationHistory)
      
      const assistantMessage = {
        role: 'assistant',
        content: aiResponse
      }
      
      setMessages((prev) => [...prev, assistantMessage])
      
      // Speak the response
      await new Promise((resolve) => {
        speakText(aiResponse, () => {
          setIsSpeaking(false)
          resolve()
        })
      })
      
      // After speaking, start listening again
      if (conversationActiveRef.current && startListeningRef.current) {
        // Wait a bit longer after speaking finishes to ensure speech recognition is ready
        setTimeout(() => {
          if (conversationActiveRef.current && startListeningRef.current && !isSpeakingRef.current) {
            startListeningRef.current()
          }
        }, 1000)
      }
    } catch (error) {
      console.error('Error generating AI response:', error)
      setIsSpeaking(false)
      if (conversationActiveRef.current && startListeningRef.current && !isSpeakingRef.current) {
        setTimeout(() => {
          if (conversationActiveRef.current && startListeningRef.current && !isSpeakingRef.current) {
            startListeningRef.current()
          }
        }, 1000)
      }
    }
  }, [imageUrl])

  const isListeningRef = useRef(false)
  const isSpeakingRef = useRef(false)

  // Keep refs in sync with state
  useEffect(() => {
    isListeningRef.current = isListening
  }, [isListening])

  useEffect(() => {
    isSpeakingRef.current = isSpeaking
  }, [isSpeaking])

  const manualListeningRef = useRef(false)

  const startListening = useCallback(() => {
    if (!conversationActiveRef.current) {
      setIsListening(false)
      return
    }

    // Don't start if already listening, speaking, or manual listening is active
    if (isListeningRef.current || isSpeakingRef.current || manualListeningRef.current) {
      return
    }

    setIsListening(true)
    
    listenToSpeech(
      (transcript) => {
        // Child spoke something
        setIsListening(false)
        
        if (transcript.trim()) {
          const userMessage = {
            role: 'user',
            content: transcript
          }
          
          setMessages((prev) => [...prev, userMessage])
          
          // Generate AI response
          handleAIResponse(transcript)
        } else {
          // No speech detected, try again after a delay
          setTimeout(() => {
            if (conversationActiveRef.current && !isSpeakingRef.current && !manualListeningRef.current && startListeningRef.current) {
              startListeningRef.current()
            } else {
              setIsListening(false)
            }
          }, 1500)
        }
      },
      () => {
        // Listening ended - restart if conversation is still active and not speaking
        setIsListening(false)
        
        // Only restart if conversation is active, not speaking, not manual listening, and not already listening
        if (conversationActiveRef.current && !isSpeakingRef.current && !manualListeningRef.current && startListeningRef.current) {
          setTimeout(() => {
            if (conversationActiveRef.current && !isSpeakingRef.current && !manualListeningRef.current && startListeningRef.current) {
              startListeningRef.current()
            }
          }, 800)
        }
      }
    )
  }, [handleAIResponse])

  // Export function to set manual listening state
  const setManualListening = useCallback((value) => {
    manualListeningRef.current = value
    // If manual listening starts, stop automatic listening
    if (value && isListeningRef.current) {
      setIsListening(false)
      stopListening()
    }
  }, [])

  // Store startListening in ref
  useEffect(() => {
    startListeningRef.current = startListening
  }, [startListening])

  const startConversation = useCallback(async () => {
    conversationActiveRef.current = true
    setMessages([])

    // Generate initial AI greeting based on the image
    try {
      const initialPrompt =
        'Start the very first turn of a conversation as Zubi, a friendly AI friend. ' +
        'Briefly describe one or two fun things you notice in the image, ' +
        'then ask ONE inviting question to get the child talking (for example about colours, feelings, or what might be happening).'
      
      setIsSpeaking(true)
      const aiResponse = await generateAIResponse(initialPrompt, imageUrl, [])
      
      const assistantMessage = {
        role: 'assistant',
        content: aiResponse
      }
      
      setMessages([assistantMessage])
      
      // Speak the response
      await new Promise((resolve) => {
        speakText(aiResponse, () => {
          setIsSpeaking(false)
          resolve()
        })
      })

      // Start listening for child's response
      if (startListeningRef.current) {
        startListeningRef.current()
      }
    } catch (error) {
      console.error('Error starting conversation:', error)
      setIsSpeaking(false)
      conversationActiveRef.current = false
    }
  }, [imageUrl])

  const sendMessage = useCallback(async (text) => {
    if (!conversationActiveRef.current || !text.trim()) return

    const userMessage = {
      role: 'user',
      content: text
    }
    
    setMessages((prev) => [...prev, userMessage])
    await handleAIResponse(text)
  }, [handleAIResponse])

  const stopConversation = useCallback(() => {
    conversationActiveRef.current = false
    setIsListening(false)
    setIsSpeaking(false)
    stopListening()
  }, [])

  return {
    messages,
    isListening,
    isSpeaking,
    startConversation,
    stopConversation,
    sendMessage,
    setManualListening
  }
}
