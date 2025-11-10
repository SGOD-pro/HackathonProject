import { useEffect, useState, useTransition } from "react";
import { BookOpen, Sparkles, Save, X } from "../components/Icons";
import "./Curriculum.css";
import { useDashboard } from "../contexts/DashboardContext";
import { useAuth } from "../contexts/AuthContext";
// ⚙️ Pure JS markdown stripper — no npm required
function stripMarkdown(mdText) {
  if (!mdText) return "";
  return mdText
    // remove code fences & inline code
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]*)`/g, "$1")
    // remove bold/italic markers
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/_(.*?)_/g, "$1")
    // remove headings
    .replace(/^#{1,6}\s*/gm, "")
    // remove list markers
    .replace(/^\s*[-+*]\s+/gm, "")
    // remove numbered list markers
    .replace(/^\s*\d+\.\s+/gm, "")
    // remove links but keep text
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    // remove images
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, "$1")
    // remove blockquotes
    .replace(/^\s*>+\s?/gm, "")
    // trim extra spaces/newlines
    .replace(/\n{2,}/g, "\n\n")
    .trim();
}

function Curriculum() {
  const { subjects, fetchSubjects, fetchClasses, classes } = useDashboard();
  const [pending, startTransition] = useTransition();
  const { user } = useAuth();

  const [form, setForm] = useState({
    topicName: "",
    subject: "",
    classLevel: "",
    style: "lesson",
    duration: 45,
  });

  const [aiResponse, setAiResponse] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  // Load data on mount
  useEffect(() => {
    if (!subjects?.length)
      startTransition(async () => {
        await fetchSubjects();
      });

    if (!classes?.length)
      startTransition(async () => {
        await fetchClasses();
      });
  }, []);

  // Handle form changes
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // 🔥 STREAM AI GENERATION
  const handleGenerate = async () => {
    const { topicName, subject, classLevel, style, duration } = form;
    if (!topicName || !subject || !classLevel) {
      setError("Please fill all fields before generating.");
      return;
    }

    setGenerating(true);
    setError("");
    setAiResponse("");

    try {
      const payload = {
        subject,
        topicTitle: topicName,
        classId: classLevel,
        level: "grade-appropriate",
        duration: `${duration} minutes`,
        outcomes: "",
        generateType: style, // optional for multi-mode generator
      };

      const res = await fetch("http://localhost:8080/api/v1/curriculum/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok || !res.body) throw new Error("Failed to connect to AI stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n\n").filter((l) => l.startsWith("data:"));

        for (const line of lines) {
          const token = line.replace("data:", "").trim();
          if (token === "[STREAM_END]") {
            setGenerating(false);
            return;
          }
          const cleanToken = stripMarkdown(token);
          setAiResponse((prev) => prev + cleanToken + " ");
          fullText += token + " ";
          // setAiResponse((prev) => prev + token + " ");
        }
      }
    } catch (err) {
      console.error("AI generation failed:", err);
      setError("Failed to generate AI lesson plan.");
    } finally {
      setGenerating(false);
    }
  };

  // Save plan (you can wire this to your backend)
  const handleSavePlan = async () => {
    if (!aiResponse) return alert("No plan generated yet!");
    alert(`✅ Saved lesson plan for ${form.topicName}`);
    // TODO: Add save logic (POST to /curriculum/save)
  };

  return (
    <div className="curriculum-page">
      <div className="curriculum-header">
        <h1>Curriculum Management</h1>
        <p>Manage subjects and generate AI-powered lesson plans</p>
      </div>

      <div className="popup-content">
        <div className="popup-body">
          {/* Input Section */}
          <div className="input-section">
            <label>Topic Name</label>
            <input
              type="text"
              value={form.topicName}
              onChange={(e) => handleChange("topicName", e.target.value)}
              placeholder="Enter topic name (e.g., Algebra)"
            />

            <label>Select Subject</label>
            <select
              value={form.subject}
              onChange={(e) => handleChange("subject", e.target.value)}
            >
              <option value="" style={{ color: "black" }}>-- Select Subject --</option>
              {subjects?.map((s, i) => (
                <option key={i} value={s} style={{ color: "black" }}>
                  {s}
                </option>
              ))}
            </select>

            <label>Select Class</label>
            <select
              value={form.classLevel}
              onChange={(e) => handleChange("classLevel", e.target.value)}
            >
              <option value="" style={{ color: "black" }}>-- Select Class --</option>
              {classes?.map((c, i) => (
                <option key={i} value={c._id || c.name} style={{ color: "black" }}>
                  {c.name}
                </option>
              ))}
            </select>

            <label>Style</label>
            <select
              value={form.style}
              onChange={(e) => handleChange("style", e.target.value)}
            >
              <option value="lesson" style={{ color: "black" }}>Lesson</option>
              <option value="assignment" style={{ color: "black" }}>Assignment</option>
              <option value="quiz" style={{ color: "black" }}>Quiz</option>
              <option value="test" style={{ color: "black" }}>Test</option>
              <option value="mcq" style={{ color: "black" }}>MCQ</option>
            </select>

            <label>Duration (minutes)</label>
            <input
              type="number"
              value={form.duration}
              onChange={(e) => handleChange("duration", e.target.value)}
              min={5}
              max={60}
            />

            <button
              className="ai-generate-btn"
              onClick={handleGenerate}
              disabled={generating}
            >
              <Sparkles size={18} />
              <span>{generating ? "Generating..." : "Generate with AI"}</span>
            </button>

            {error && <p className="error-text">{error}</p>}
          </div>

          {/* Streaming Response */}
          {aiResponse && (
            <div className="response-section">
              <label>AI Generated Lesson Plan</label>
              <textarea
                value={aiResponse}
                onChange={(e) => setAiResponse(e.target.value)}
                rows={15}
              />
              <button className="save-plan-btn" onClick={handleSavePlan}>
                <Save size={18} />
                <span>Save to Curriculum</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Curriculum;
