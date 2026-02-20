# 🎨 Speak with Zubi

A real-time AI conversation interface designed for children, featuring voice interaction and image-based conversations.

## Features

- 🖼️ **Image Display**: Shows an engaging image that serves as the conversation topic
- 🎤 **Voice Interaction**: Speech-to-text and text-to-speech capabilities using Web Speech API
- 🤖 **AI Conversation**: Powered by OpenAI GPT-4 Vision for intelligent, child-friendly responses
- ⏱️ **1-Minute Timer**: Automatic conversation timer to manage session duration
- ✨ **Interactive UI**: Animated effects and visual feedback during conversations
- 🎨 **Child-Friendly Design**: Colorful, engaging interface designed for young users

## Tech Stack

- **Frontend**: React 19 with Vite
- **AI**: OpenAI GPT-4 Vision API
- **Voice**: Web Speech API (Speech Recognition & Speech Synthesis)
- **Styling**: CSS3 with animations

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Key**
   - Create a `.env` file in the root directory
   - Add your OpenAI API key:
     ```
     VITE_OPENAI_API_KEY=your_api_key_here
     ```
   - Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## How It Works

1. **Image Display**: The app displays an image (default or custom URL)
2. **Start Conversation**: Click "Start Conversation" to begin
3. **AI Initiation**: Zubi (the AI) starts with a greeting and question about the image
4. **Voice Interaction**: 
   - The app listens for the child's voice input
   - Processes the input and generates an AI response
   - Speaks the response using text-to-speech
5. **Timer**: The conversation runs for 1 minute, then automatically stops
6. **UI Interactions**: 
   - Image pulses and sparkles during active conversation
   - Visual indicators show listening/speaking status
   - Animated message bubbles

## Browser Compatibility

- **Chrome/Edge**: Full support (recommended)
- **Firefox**: Partial support (may need fallbacks)
- **Safari**: Limited support for speech recognition

## Features Breakdown

### Voice Features
- Speech-to-text using Web Speech API
- Text-to-speech with child-friendly voice settings
- Automatic conversation flow management

### AI Features
- Image analysis using GPT-4 Vision
- Context-aware conversations
- Child-appropriate language and responses
- Fallback responses when API is unavailable

### UI Features
- Responsive design (mobile-friendly)
- Animated image effects during conversation
- Real-time conversation display
- Status indicators (listening/speaking)
- Timer display

## Customization

- **Change Default Image**: Modify `DEFAULT_IMAGE` in `src/App.jsx`
- **Adjust Timer**: Change `timeRemaining` initial value (currently 60 seconds)
- **Voice Settings**: Modify `speechService.js` for different voice parameters
- **AI Personality**: Update system prompt in `aiService.js`

## Notes

- Requires microphone permissions for voice input
- OpenAI API key is required for full functionality (fallback mode available)
- Best experience in Chrome/Edge browsers
- HTTPS required for speech recognition in production

## License

MIT
