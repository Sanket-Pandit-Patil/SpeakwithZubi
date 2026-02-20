import { useState, useEffect } from 'react'
import './ImageDisplay.css'

function ImageDisplay({ imageUrl, isActive, onImageChange }) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [animationClass, setAnimationClass] = useState('')

  useEffect(() => {
    if (isActive) {
      // Add pulsing animation when conversation is active
      setAnimationClass('pulse')
      const interval = setInterval(() => {
        setAnimationClass((prev) => (prev === 'pulse' ? 'pulse-alt' : 'pulse'))
      }, 2000)
      return () => clearInterval(interval)
    } else {
      setAnimationClass('')
    }
  }, [isActive])

  const handleImageLoad = () => {
    setImageLoaded(true)
  }

  const handleImageError = () => {
    setImageLoaded(false)
    // Fallback to a default image if the URL fails
    onImageChange('https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&q=80')
  }

  return (
    <div className={`image-display ${animationClass}`}>
      <div className="image-container">
        {!imageLoaded && (
          <div className="image-placeholder">
            <div className="spinner"></div>
            <p>Loading image...</p>
          </div>
        )}
        <img
          src={imageUrl}
          alt="Conversation topic"
          onLoad={handleImageLoad}
          onError={handleImageError}
          className={`conversation-image ${imageLoaded ? 'loaded' : ''}`}
        />
        {isActive && (
          <div className="image-overlay">
            <div className="sparkle">✨</div>
            <div className="sparkle delay-1">⭐</div>
            <div className="sparkle delay-2">💫</div>
          </div>
        )}
      </div>
      <div className="image-controls">
        <label htmlFor="image-url-input" className="image-url-label">
          Change Image URL:
        </label>
        <input
          id="image-url-input"
          type="text"
          value={imageUrl}
          onChange={(e) => onImageChange(e.target.value)}
          placeholder="Enter image URL"
          className="image-url-input"
          disabled={isActive}
        />
      </div>
    </div>
  )
}

export default ImageDisplay
