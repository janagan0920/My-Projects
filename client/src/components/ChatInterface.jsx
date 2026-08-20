import React, { useRef, useEffect, useState } from 'react';
import ChatMessage from './ChatMessage';
import InputArea from './InputArea';
import { Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ChatInterface = ({ messages, onSendMessage, isTyping, onNavigate }) => {
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const [ttsEnabled, setTtsEnabled] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();

    // Auto-speak latest AI response if TTS is turned on
    if (ttsEnabled && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.sender === 'ai' && lastMsg.text && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // stop current audio
        const utterance = new SpeechSynthesisUtterance(lastMsg.text.replace(/[*_#]/g, ''));
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [messages, isTyping, ttsEnabled]);

  const toggleTts = () => {
    if (ttsEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTtsEnabled(!ttsEnabled);
  };

  return (
    <div className="chat-interface">
      <header className="chat-header">
        <button className="back-btn" onClick={() => navigate('/')} title="Return to Home">
          <ArrowLeft size={20} />
        </button>

        <div className="header-avatar">
          <img src="https://ui-avatars.com/api/?name=Dr+AI&background=e0f2fe&color=0ea5e9" alt="Dr. AI" />
          <div className="status-dot"></div>
        </div>

        <div className="header-info">
          <h2>Dr. AI Assistant</h2>
          <span className="status-text">Online • Voice Enabled</span>
        </div>

        <button
          className={`tts-btn ${ttsEnabled ? 'active' : ''}`}
          onClick={toggleTts}
          title={ttsEnabled ? "Mute Spoken AI Responses" : "Enable Spoken AI Audio Responses"}
        >
          {ttsEnabled ? <Volume2 size={20} color="#10b981" /> : <VolumeX size={20} color="#94a3b8" />}
        </button>
      </header>

      <div className="messages-area">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} onNavigate={onNavigate} />
        ))}
        {isTyping && (
          <ChatMessage
            message={{
              id: 'typing',
              type: 'typing',
              sender: 'ai',
              timestamp: Date.now()
            }}
          />
        )}
        <div ref={messagesEndRef} />
      </div>

      <InputArea onSend={onSendMessage} disabled={isTyping} />

      <style>{`
        .chat-interface {
          height: 100vh;
          display: flex;
          flex-direction: column;
          background: transparent;
        }
        
        .chat-header {
          padding: 1.25rem 1.5rem;
          background: rgba(19, 27, 46, 0.75);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-glass);
          display: flex;
          align-items: center;
          gap: 14px;
          box-shadow: var(--shadow-sm);
          z-index: 10;
        }
        
        .back-btn {
          background: rgba(30, 41, 59, 0.7);
          border: 1px solid var(--border-glass);
          width: 38px;
          height: 38px;
          border-radius: 50%;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .back-btn:hover {
          border-color: var(--primary-color);
        }

        .tts-btn {
          background: rgba(30, 41, 59, 0.7);
          border: 1px solid var(--border-glass);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tts-btn.active {
          background: rgba(16, 185, 129, 0.15);
          border-color: rgba(16, 185, 129, 0.4);
        }

        .header-avatar {
          position: relative;
          width: 46px;
          height: 46px;
        }
        
        .header-avatar img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid var(--primary-color);
        }
        
        .status-dot {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 12px;
          height: 12px;
          background: #10b981;
          border: 2px solid var(--bg-dark);
          border-radius: 50%;
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
        }
        
        .header-info {
          flex: 1;
        }
        
        .header-info h2 {
          font-size: 1.1rem;
          font-weight: 700;
          color: #f8fafc;
          margin: 0;
        }
        
        .status-text {
          font-size: 0.8rem;
          color: var(--primary-color);
          font-weight: 500;
        }
        
        .more-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          color: var(--text-muted);
          cursor: pointer;
          transition: color 0.2s;
        }

        .more-btn:hover {
          color: #f8fafc;
        }
        
        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem 1rem;
          background: transparent;
        }
      `}</style>
    </div>
  );
};

export default ChatInterface;
