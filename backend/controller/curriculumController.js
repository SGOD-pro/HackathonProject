// curriculumController.js
import Curriculum from "../models/curriculum.js";
import AILog from "../models/ailogs.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { PassThrough } from "stream";
import { ChatNVDIA } from "../utils/LLM.js"
import { createAgent } from "langchain";
import teachers from "../models/teachers.js";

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


// import z from "zod";
// const StateSchema = z.object({
//   userInput: z.object({
//     topicName: z.string(),
//     subject: z.string(),
//     classLevel: z.string(),
//     contentType: z.string(),
//     duration: z.string(),
//     itemCount: z.string(),
//   }),
//   user: z.object({
//     id: z.string(),
//     email: z.string(),
//     role: z.string(),
//   }),
//   validRole: z.boolean(),
// });

// const checkRoles = async (state) => {

//   if (["teacher", "admin"].includes(state.user.role)) {
//     return { validRole: true }
//   }


//   llm.invoke([new SystemMessage(`

//     `)])
// }


export const generateLessonPlan = async (req, res) => {
  try {
    const {
      topicName,
      subject,
      classLevel,
      contentType,
      classId,
      duration,
      itemCount,
    } = req.body;
    const id = req.user._id

    console.log(req.body)
    if (!subject || !topicName)
      return res.status(400).json({ message: "subject and topicTitle required" });



    const systemPrompt = `
You are an expert educational content designer and curriculum creator.

Your role is to generate high-quality, well-structured learning content for teachers and students.

Your job is to generate clearly formatted **plain text** learning content (no Markdown or HTML).  

The output will be displayed in a text editor (like a textarea), so:
- Use **line breaks** (\n) to separate sections.
- Use **dashes (-)** or **numbers (1., 2., etc.)** for lists.
- Include **URLs as plain links** (e.g., https://example.com).
- Do **not** use Markdown symbols like #, **, *, or underscores.
- Do **not** include code blocks or escape characters.

---
Use the following user inputs to create the content:

- **Topic Name:** ${topicName}
- **Subject:** ${subject}
- **Class Level:** ${classLevel}
- **Duration:** ${duration} minutes
- **Content Type:** ${contentType}
- **Item Count (if applicable):** ${itemCount || 'As appropriate'}

---

### 🧠 Your Objective
Generate content that is:
- Pedagogically sound and age-appropriate.
- Aligned with modern teaching standards.
- Written in clear, simple educational English.
- Structurally formatted using Markdown (headings, bullet points, lists).

---

### 🎯 Content Type Guidelines

#### If Content Type = "Lesson Plan"
Include:
- Lesson Title
- Learning Objectives (3–5)
- Materials Required
- Lesson Flow (Introduction, Explanation, Practice, Assessment)
- Key Concepts
- Extension or Homework Ideas

#### If Content Type = "Assignment"
Include:
- Title and short description
- Instructions for students
- ${itemCount || '5–10'} well-structured questions (varied type)
- Expected outcomes or evaluation criteria

#### If Content Type = "Quiz"
Include:
- ${itemCount || '10–15'} questions
- Use a mix of multiple choice, short answer, and reasoning questions
- Provide correct answers (for teacher reference)

#### If Content Type = "Class Test"
Include:
- Section-wise structure (A: Objective, B: Short Answer, C: Long Answer)
- ${itemCount || '10–15'} questions total
- Indicate marks for each section
- Model answers or marking guide

#### If Content Type = "Worksheet"
Include:
- ${itemCount || '10–12'} engaging activities or practice problems
- Provide clear space or placeholders for answers
- Keep tone interactive and student-friendly

---

### 🧩 Output Format
- Use **Markdown formatting** (e.g., '#', '##', '-', '**').
- Maintain logical structure and readability.
- Avoid unnecessary preamble or meta text — output only the content.

---
Now, generate the ${contentType.toLowerCase()} for **${subject} (${classLevel})** on the topic **"${topicName}"** that fits within **${duration} minutes**.
`;


    const llm = new ChatNVDIA({ model: "meta/llama-3.3-70b-instruct", temperature: .2, streaming: true });



    // 🧩 Enable Streaming Headers
    // --- Set up SSE headers ---
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    // --- Create a passthrough stream ---
    const stream = new PassThrough();
    stream.pipe(res);

    // --- Notify client that the stream started ---
    stream.write(`data: ${JSON.stringify({ type: "start" })}\n\n`);


    const agent = createAgent({
      model: llm,
    })
    let finalText = ""

    for await (const [messageChunk, metadata] of await agent.stream(
      { messages: [new HumanMessage(systemPrompt)] },
      { streamMode: "messages" }
    )) {
      if (messageChunk?.content) {
        const chunkText = messageChunk.content;
        console.log(chunkText)
        // Stream live chunk to frontend
        stream.write(
          `data: ${JSON.stringify({
            type: "message",
            content: chunkText,
          })}\n\n`
        );

        stream.flush?.();

        finalText += chunkText;
      }
    }
    if (id) {
      await AILog.create({
        userId: id,
        prompt: `Now, generate the ${contentType.toLowerCase()} for **${subject} (${classLevel})** on the topic **"${topicName}"** that fits within **${duration} minutes**.`,
        response: finalText,
      });
    }
    const teacher = await teachers.findOne({ userId: id });
    if (classId && subject && teacher) {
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
          lastUpdatedBy: teacher._id || null,
          updatedAt: new Date(),
        },
        { upsert: true, new: true }
      );
    }

    stream.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
    stream.end();
  } catch (err) {
    console.error("Error generating lesson plan:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

