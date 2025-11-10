import { useState, useCallback, useRef } from 'react';
import { X } from '../components/Icons';
import { useAuth } from '../contexts/AuthContext';
import GenerationForm from '../components/GenerationForm';
import StreamingResponse from '../components/StreamingResponse';
import './Curriculum.css';
import { useDashboard } from '../contexts/DashboardContext';
function Curriculum() {
  const { user } = useAuth();
  const [showPopup, setShowPopup] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const readerRef = useRef(null);
  const { classes } = useDashboard()
  const [form, setForm] = useState({
    topicName: '',
    subject: '',
    classId: '',
    contentType: 'lesson',
    duration: 45,
    itemCount: 10,
  });

  const handleFormChange = useCallback((key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleGenerate = useCallback(async () => {
    const { topicName, subject, classLevel } = form;
    if (!topicName || !subject || !classLevel) {
      setError('Please fill all required fields');
      return;
    }

    setGenerating(true);
    setError('');
    setAiResponse('');
    const payload = {
      subject,
      topicName,
      classId: classLevel,
      classLevel: classes?.find((c) => c._id === classLevel).name,
      contentType: form.contentType,
      duration: form.duration,
      itemCount: form.itemCount,
      userId: user?.email,
    }
    console.log(payload)
    try {
      const response = await fetch('http://10.5.157.124:8080/api/v1/curriculum/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok || !response.body) {
        throw new Error('Failed to generate content');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      readerRef.current = reader;


      let fullText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        // Split by SSE message blocks (separated by \n\n)
        const lines = chunk.split("\n\n").filter(l => l.trim().startsWith("data:"));

        for (const line of lines) {
          // Parse JSON safely
          const jsonData = line.replace(/^data:\s*/, "").trim();

          if (!jsonData) continue;
          if (jsonData === "[STREAM_END]") {
            setGenerating(false);
            return;
          }

          let data;
          try {
            data = JSON.parse(jsonData);
          } catch (err) {
            console.warn("Non-JSON SSE line:", jsonData);
            continue;
          }

          // Process message types
          if (data.type === "start") {
            setAiResponse(""); // clear previous response
            continue;
          }

          if (data.type === "message" && data.content) {
            fullText += data.content;
            setAiResponse(prev => prev + data.content);
          }

          if (data.type === "done") {
            setGenerating(false);
            break;
          }

          if (data.type === "error") {
            console.error("Stream error:", data.message);
            setGenerating(false);
            break;
          }
        }
      }
    } catch (err) {
      console.error('Generation failed:', err);
      setError('Failed to generate content. Please try again.');
      setGenerating(false);
    }
  }, [form, user]);

  const handleSavePlan = useCallback(async () => {
    if (!aiResponse) return;
    try {
      const payload = {
        subject: form.subject,
        topic: form.topicName,
        classLevel: form.classLevel,
        contentType: form.contentType,
        content: aiResponse,
        userId: user?.email,
      };

      await fetch('http://localhost:8080/api/v1/curriculum/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      alert('Content saved successfully!');
      closePopup();
    } catch (err) {
      setError('Failed to save content');
    }
  }, [aiResponse, form, user]);

  const handleResponseEdit = useCallback((newContent) => {
    setAiResponse(newContent);
  }, []);

  const closePopup = useCallback(() => {
    if (readerRef.current) {
      readerRef.current.cancel();
      readerRef.current = null;
    }
    setShowPopup(false);
    setForm({
      topicName: '',
      subject: '',
      classLevel: '',
      contentType: 'lesson',
      duration: 45,
      itemCount: 10,
    });
    setAiResponse('');
    setError('');
  }, []);

  return (
    <div className="curriculum-page">
      <div className="curriculum-header">
        <h1>Curriculum Management</h1>
        <p>Generate AI-powered lesson plans, assignments, quizzes, and tests</p>
      </div>

      <div className="curriculum-content">
        <div className="curriculum-card">
          <div className="card-header">
            <h2>Create New Content</h2>
            <p>Select your preferences and let AI generate customized content</p>
          </div>

          {!showPopup ? (
            <div className="quick-start">
              <div className="feature-grid">
                <div className="feature-item">
                  <div className="feature-icon">📚</div>
                  <h3>Lesson Plans</h3>
                  <p>Comprehensive structured lessons</p>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">📝</div>
                  <h3>Assignments</h3>
                  <p>Practice exercises for students</p>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">❓</div>
                  <h3>Quizzes</h3>
                  <p>Quick assessment questions</p>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">🧪</div>
                  <h3>Class Tests</h3>
                  <p>Comprehensive test papers</p>
                </div>
              </div>
              <button className="start-btn" onClick={() => setShowPopup(true)}>
                Start Creating
              </button>
            </div>
          ) : (
            <div className="popup-overlay" onClick={closePopup}>
              <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                <div className="popup-header">
                  <h2>Generate Learning Content</h2>
                  <button className="close-btn" onClick={closePopup}>
                    <X size={24} />
                  </button>
                </div>

                <div className="popup-body">
                  <GenerationForm
                    form={form}
                    onFormChange={handleFormChange}
                    onGenerate={handleGenerate}
                    isGenerating={generating}
                    error={error}
                  />

                  <StreamingResponse
                    content={aiResponse}
                    isGenerating={generating}
                    onSave={handleSavePlan}
                    onEdit={handleResponseEdit}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Curriculum;
