import React, { useState } from 'react';
import { Camera, Send, Mic, MicOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const InputArea = ({ onSend, disabled }) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const navigate = useNavigate();

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition is not supported in your browser. Please try Chrome or Edge.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setText(prev => (prev ? prev + ' ' + transcript : transcript));
      setIsListening(false);
    };

    recognition.onerror = (err) => {
      console.warn("Speech recognition error:", err);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text);
      setText('');
    }
  };

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <div className="input-actions-left">
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate('/scanner')}
          title="Scan Prescription or X-Ray"
        >
          <Camera size={20} />
        </button>

        <button
          type="button"
          className={`icon-btn ${isListening ? 'listening' : ''}`}
          onClick={handleVoiceInput}
          title={isListening ? "Listening... Speak now" : "Speak to Type (Voice Input)"}
        >
          {isListening ? <MicOff size={20} color="#f43f5e" /> : <Mic size={20} color="#06b6d4" />}
        </button>
      </div>

      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={isListening ? "Listening... Speak your symptoms" : "Type your symptoms or tap mic..."}
        disabled={disabled}
        className="chat-input"
      />

      <button type="submit" className="send-btn" disabled={!text.trim() || disabled}>
        <Send size={18} />
      </button>

      <style>{`
        .input-area {
          padding: 1.25rem 1.5rem;
          background: rgba(19, 27, 46, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-top: 1px solid var(--border-glass);
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .input-actions-left {
          display: flex;
          gap: 8px;
        }
        
        .icon-btn {
          background: rgba(30, 41, 59, 0.7);
          border: 1px solid var(--border-glass);
          font-size: 1.2rem;
          cursor: pointer;
          color: var(--text-muted);
          padding: 10px;
          border-radius: 50%;
          transition: all 0.25s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .icon-btn.listening {
          background: rgba(244, 63, 94, 0.2);
          border-color: rgba(244, 63, 94, 0.5);
          animation: pulseMic 1.2s infinite;
        }

        @keyframes pulseMic {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.4); }
          70% { transform: scale(1.1); box-shadow: 0 0 0 10px rgba(244, 63, 94, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0); }
        }
        
        .icon-btn:hover {
          background: rgba(6, 182, 212, 0.2);
          border-color: var(--primary-color);
          color: var(--primary-color);
        }
        
        .chat-input {
          flex: 1;
          padding: 12px 18px;
          border-radius: 30px;
          border: 1px solid var(--border-glass);
          background: rgba(11, 15, 25, 0.6);
          color: #f8fafc;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.25s ease;
          font-family: inherit;
        }
        
        .chat-input::placeholder {
          color: var(--text-dim);
        }

        .chat-input:focus {
          border-color: var(--border-glow);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.25);
          background: rgba(15, 23, 42, 0.8);
        }
        
        .send-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: none;
          background: var(--primary-gradient);
          color: white;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
          transition: all 0.25s ease;
          padding-left: 4px;
        }
        
        .send-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          background: rgba(30, 41, 59, 0.8);
          box-shadow: none;
        }
        
        .send-btn:not(:disabled):hover {
          transform: scale(1.08);
          box-shadow: 0 6px 20px rgba(6, 182, 212, 0.6);
        }
      `}</style>
    </form>
  );
};

export default InputArea;
