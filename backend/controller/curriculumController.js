// curriculumController.js
import Curriculum from "../models/curriculum.js";
import AILog from "../models/ailogs.js";
import { HumanMessage } from "@langchain/core/messages";
import { PassThrough } from "stream";
import { ChatNVDIA } from "../utils/LLM.js"
export const getCurriculumForClass = async (req, res) => {
  try {
    const { classId } = req.params;
    if (!classId) return res.status(400).json({ message: "classId required" });

    const items = await Curriculum.find({ classId }).lean();
    res.json({ curriculum: items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const generateLessonPlan = async (req, res) => {
  try {
    const {
      classId,
      subject,
      topicTitle,
      level = "grade-appropriate",
      duration = "45 minutes",
      outcomes = "",
    } = req.body;

    if (!subject || !topicTitle)
      return res.status(400).json({ message: "subject and topicTitle required" });

    // 🧠 Build AI prompt
    const prompt = `
You are an expert academic content designer.

Create a detailed, clearly formatted **lesson plan** for the topic:
Subject: ${subject}
Topic: ${topicTitle}
Level: ${level}
Duration: ${duration}

The lesson plan must be **plain text only** — do NOT use markdown, symbols (*, #, -, etc.), or special formatting.  
Use clear section headings written in uppercase followed by a colon.

Include these sections in order:
1. LESSON TITLE
2. OBJECTIVES
3. MATERIALS REQUIRED
4. LESSON INTRODUCTION
5. STEP-BY-STEP TEACHING PROCEDURE
6. CLASS ACTIVITIES OR PRACTICE
7. ASSESSMENT METHODS
8. EXTENSION OR HOMEWORK
${outcomes ? `9. DESIRED OUTCOMES: ${outcomes}` : ""}

Rules:
- Write in professional, human-readable sentences.
- No markdown, bullet symbols, or numbering in front of lines.
- Separate sections with one blank line.
- Keep tone suitable for teachers creating class lesson plans.
`;


    // 🧩 Enable Streaming Headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = new PassThrough();
    stream.pipe(res);

    // 🧠 Create a streaming LLM instance
    const streamingLLM = new ChatNVDIA.constructor({
      streaming: true,
      callbacks: [
        {
          handleLLMNewToken(token) {
            stream.write(`data: ${token}\n\n`);
          },
          handleLLMEnd() {
            stream.write("data: [STREAM_END]\n\n");
          },
          handleLLMError(err) {
            console.error("Stream error:", err);
            stream.write(`data: ERROR: ${err.message}\n\n`);
          },
        },
      ],
    });

    // 🪄 Invoke LangChain LLM Stream
    const response = await streamingLLM.invoke([new HumanMessage(prompt)]);

    // ✅ Store final output (after streaming)
    const finalText = response.content;
    if (req.user?.id) {
      await AILog.create({
        userId: req.user.id,
        prompt,
        response: finalText,
      });
    }

    // ✅ Save in Curriculum
    if (classId && subject) {
      await Curriculum.findOneAndUpdate(
        { classId, subject },
        {
          $push: {
            topics: {
              title: topicTitle,
              aiSuggestedPlan: finalText,
              description: "",
              week: null,
            },
          },
          lastUpdatedBy: req.user?.id || null,
          updatedAt: new Date(),
        },
        { upsert: true, new: true }
      );
    }

    // 🔚 Close stream
    stream.write(`data: ✅ [FINAL]: ${finalText}\n\n`);
    stream.end();
  } catch (err) {
    console.error("Error generating lesson plan:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

