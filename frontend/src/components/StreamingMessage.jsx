import { memo, useMemo } from 'react';
import { Bot, User } from './Icons';

const StreamingMessage = memo(function StreamingMessage({ message, isStreaming }) {
  const formattedTime = useMemo(() => {
    if (!message.timestamp) return '';
    return new Date(message.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [message.timestamp]);

  return (
    <div className={`message ${message.role}`}>
      <div className="message-avatar">
        {message.role === 'assistant' ? <Bot size={20} /> : <User size={20} />}
      </div>
      <div className="message-content">
        <p>{message.content}</p>
        <span className="message-time">{formattedTime}</span>
        {isStreaming && message.role === 'assistant' && (
          <span className="streaming-indicator">
            <span className="pulse"></span>
          </span>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.isStreaming === nextProps.isStreaming
  );
});

export default StreamingMessage;
