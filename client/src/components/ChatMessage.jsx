import React from 'react';
import ResultCard from './ResultCard';
import { Bot } from 'lucide-react';

const ChatMessage = ({ message, onNavigate }) => {
  const isUser = message.sender === 'user';

  return (
    <div className={`message-row ${isUser ? 'user-row' : 'ai-row'} fade-in`}>
      {!isUser && (
        <div className="avatar">
          <Bot size={20} color="#06b6d4" />
        </div>
      )}

      <div className="message-content">
        {message.type === 'text' && (
          <div className={`bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
            {message.text}
          </div>
        )}

        {message.type === 'typing' && (
          <div className="bubble ai-bubble typing-bubble">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
        )}

        {message.type === 'result' && (
          <ResultCard data={message.data} onNavigate={onNavigate} />
        )}

        <span className="timestamp">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <style>{`
        .message-row {
          display: flex;
          margin-bottom: 1.5rem;
          align-items: flex-end;
          padding: 0 0.5rem;
        }
        
        .user-row {
          justify-content: flex-end;
        }
        
        .ai-row {
          justify-content: flex-start;
        }
        
        .avatar {
          width: 36px;
          height: 36px;
          background: rgba(6, 182, 212, 0.15);
          border: 1px solid var(--border-glow);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          margin-right: 10px;
          margin-bottom: 20px;
          box-shadow: 0 0 12px rgba(6, 182, 212, 0.2);
        }
        
        .message-content {
          display: flex;
          flex-direction: column;
          max-width: 82%;
          align-items: ${isUser ? 'flex-end' : 'flex-start'};
        }
        
        .bubble {
          padding: 14px 18px;
          border-radius: 20px;
          font-size: 0.95rem;
          line-height: 1.5;
          position: relative;
        }
        
        .user-bubble {
          background: var(--primary-gradient);
          color: white;
          border-bottom-right-radius: 4px;
          box-shadow: 0 4px 15px rgba(6, 182, 212, 0.35);
        }
        
        .ai-bubble {
          background: rgba(19, 27, 46, 0.85);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-glass);
          color: #f8fafc;
          border-bottom-left-radius: 4px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        }
        
        .typing-bubble {
          padding: 14px 22px;
          min-width: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        
        .timestamp {
          font-size: 0.7rem;
          color: var(--text-dim);
          margin-top: 6px;
          padding: 0 4px;
        }
      `}</style>
    </div>
  );
};

export default ChatMessage;
