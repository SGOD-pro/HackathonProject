// src/graph/academic.nodes.js
import { IntentSchema, buildQueryByType } from "./academic.utils.js";
import { ChatNVDIA } from "../utils/LLM.js";
// import { Attendance, Assignment, Student, Teacher, Class, Curriculum } from "../models/index.js";



// Role check node
export async function roleCheckNode(state) {
    const role = state.user.role;
    if (["admin", "teacher", "student"].includes(role)) {
        return { validRole: true };
    }
    return { validRole: false };
}

// LLM agent node
export async function agentNode(state) {
    const userQuery = state.userInput.freeText;
    console.log("from agent node", state);
    const prompt = `
You are an academic query parser. The user will ask any academic question about students, teachers, attendance, assignments, subjects, etc.
Return a JSON object matching this schema:
${IntentSchema.toString()}
User query: "${userQuery}"
`;
    const llm = new ChatNVDIA({
        modelName: "openai/gpt-oss-120b",
        temperature: 0.6,
        streaming:true,
    });
    const response = await llm.invoke([{ role: "user", content: prompt }]);

    try {
        const parsed = JSON.parse(response.content);
        const valid = IntentSchema.parse(parsed);
        return { llmParsed: valid, userInput: { ...state.userInput, ...valid } };
    } catch {
        return { llmResponse: "Sorry, I couldn't understand your academic query." };
    }
}

// Tool node — executes Mongo query based on intent
export async function toolNode(state) {
    const { queryType, filters } = state.userInput;
    const { role, id } = state.user;
    console.log("from tool node", state);

    const { model, pipeline } = await buildQueryByType(queryType, filters, role, id);

    if (!model || !pipeline) return { llmResponse: "Query not supported yet." };

    const result = await model.aggregate(pipeline);
    return { dbResult: result };
}

// Format node — summarization for human output
export async function formatNode(state) {
    if (!state.dbResult) return { llmResponse: "No data found." };
    console.log("from format node", state);

    const summaryPrompt = `
    Your job is to generate clearly formatted **plain text** learning content (no Markdown or HTML).  

The output will be displayed in a text editor (like a textarea), so:
- Use **line breaks** (\n) to separate sections.
- Use **dashes (-)** or **numbers (1., 2., etc.)** for lists.
- Include **URLs as plain links** (e.g., https://example.com).
- Do **not** use Markdown symbols like #, **, *, or underscores.
- Do **not** include code blocks or escape characters.

---
Summarize the following academic data in short, human-readable text:
${JSON.stringify(state.dbResult)}
`;
    const llm = new ChatNVDIA({
        modelName: "speakleash/bielik-11b-v2.6-instruct",
        temperature: 0.3,
        streaming:true,
    });
    const summary = await llm.invoke([{ role: "user", content: summaryPrompt }]);
    return { llmResponse: summary.content };
}