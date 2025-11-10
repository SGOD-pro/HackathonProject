import { memo } from 'react';
import { Save } from './Icons';

const StreamingResponse = memo(function StreamingResponse({ content, isGenerating, onSave, onEdit }) {
  if (!content && !isGenerating) return null;

  return (
    <div className="response-section">
      <label>AI Generated Content</label>
      <div className="streaming-container">
        <textarea
          value={content}
          onChange={(e) => onEdit(e.target.value)}
          rows={15}
          placeholder="Generated content will appear here..."
        />
        {isGenerating && (
          <div className="streaming-indicator">
            <span className="pulse-dot"></span>
            <span className="pulse-text">Generating...</span>
          </div>
        )}
      </div>
      {content && !isGenerating && (
        <button className="save-plan-btn" onClick={onSave}>
          <Save size={18} />
          <span>Save to Curriculum</span>
        </button>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.content === nextProps.content &&
    prevProps.isGenerating === nextProps.isGenerating
  );
});

export default StreamingResponse;
