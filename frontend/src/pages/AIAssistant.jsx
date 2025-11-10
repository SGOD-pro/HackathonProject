import { useState, useRef, useEffect } from 'react';
import { useAuth } from "../contexts/AuthContext"
import { Send, Bot, User } from '../components/Icons';
import './AIAssistant.css';

function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. How can I help you today?',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const userMessage = { role: 'user', content: inputText };
    setMessages((m) => [...m, userMessage]);
    setInputText('');
    setMessages((m) => [...m, { role: 'assistant', content: '' }]);

    const resp = await fetch('http://10.5.157.124:8080/api/v1/chat/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ prompt: inputText }),
    });

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let done = false;
    let aiContent = '';

    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      const chunk = decoder.decode(value);
      console.log(chunk)
      const lines = chunk.split('\n\n').filter(Boolean);
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = JSON.parse(line.slice(5));
        if (data.type === 'message') {
          aiContent += data.content;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: aiContent };
            return updated;
          });
        }
      }
    }
  };


  return (
    <div className="ai-assistant-page">
      <div className="chat-container">
        <div className="chat-header">
          <div className="header-info">
            <Bot size={28} />
            <div>
              <h2>AI Assistant</h2>
              <p>Your personal teaching copilot</p>
            </div>
          </div>
          <div className="user-context">
            <span>{user?.name || 'User'}</span>
            <span className="role-badge">{user?.role || 'Guest'}</span>
          </div>
        </div>

        <div className="messages-container">
          {messages.map(message => (
            <div key={message.id} className={`message ${message.role}`}>
              <div className="message-avatar">
                {message.role === 'assistant' ? <Bot size={20} /> : <User size={20} />}
              </div>
              <div className="message-content">
                {message.role === 'assistant' ? <div
                  className="message-content"
                  dangerouslySetInnerHTML={{ __html: message.content }}
                ></div> : <p>{message.content}</p>}
                <span className="message-time">
                  {message.timestamp
                    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="message assistant typing">
              <div className="message-avatar">
                <Bot size={20} />
              </div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-container" onSubmit={handleSubmit}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask me anything about teaching, curriculum, or lesson planning..."
            disabled={isTyping}
          />
          <button type="submit" disabled={!inputText.trim() || isTyping}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistant;
