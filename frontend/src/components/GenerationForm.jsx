import { memo } from 'react';
import { Sparkles } from './Icons';
import { useEffect } from 'react';
import { useTransition } from 'react';
import { useDashboard } from '../contexts/DashboardContext';
const GenerationForm = memo(function GenerationForm({
  form,
  onFormChange,
  onGenerate,
  isGenerating,
  error,
}) {
  const { classes, fetchClasses, subjects, fetchSubjects } = useDashboard();
  const [isPending, startTransition] = useTransition()
  useEffect(() => {
    if (!classes || classes.length === 0) {
      startTransition(async () => {
        await fetchClasses();
      })
    }
  }, []);
  useEffect(() => {
    if (!subjects || subjects.length === 0) {
      startTransition(async () => {
        await fetchSubjects();
      })
    }
  }, [])
  return (
    <div className="input-section">
      <div className="form-row">
        <div className="form-group">
          <label>Topic Name</label>
          <input
            type="text"
            value={form.topicName}
            onChange={(e) => onFormChange('topicName', e.target.value)}
            placeholder="e.g., Quadratic Equations"
            disabled={isGenerating}
          />
        </div>

        <div className="form-group">
          <label>Subject</label>
          <select
            value={form.subject}
            onChange={(e) => onFormChange('subject', e.target.value)}
            disabled={isGenerating}
          >
            <option value="">-- Select Subject --</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Difficulty Level (Class)</label>
          <select
            value={form.classLevel}
            onChange={(e) => onFormChange('classLevel', e.target.value)}
            disabled={isGenerating}
          >
            <option value="">-- Select Class --</option>
            {classes.map((classLevel) => (
              <option key={classLevel._id} value={classLevel._id}>
                {classLevel.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Content Type</label>
          <select
            value={form.contentType}
            onChange={(e) => onFormChange('contentType', e.target.value)}
            disabled={isGenerating}
          >
            <option value="lesson">Lesson Plan</option>
            <option value="assignment">Assignment</option>
            <option value="quiz">Quiz</option>
            <option value="test">Class Test</option>
            <option value="worksheet">Worksheet</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Duration (minutes)</label>
          <input
            type="number"
            value={form.duration}
            onChange={(e) => onFormChange('duration', e.target.value)}
            min="5"
            max="120"
            disabled={isGenerating}
          />
        </div>

        <div className="form-group">
          <label>Number of Questions/Items</label>
          <input
            type="number"
            value={form.itemCount}
            onChange={(e) => onFormChange('itemCount', e.target.value)}
            min="1"
            max="50"
            disabled={isGenerating}
          />
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      <button
        className="ai-generate-btn"
        onClick={onGenerate}
        disabled={isGenerating || !form.topicName || !form.subject || !form.classLevel}
      >
        <Sparkles size={18} />
        <span>{isGenerating ? 'Generating...' : 'Generate with AI'}</span>
      </button>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    JSON.stringify(prevProps.form) === JSON.stringify(nextProps.form) &&
    prevProps.isGenerating === nextProps.isGenerating &&
    prevProps.error === nextProps.error
  );
});

export default GenerationForm;
