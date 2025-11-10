import { z } from "zod";
import { ChatNVDIA } from "../utils/LLM.js";
import { StateGraph } from "@langchain/langgraph";
import { buildQueryByType } from "../graph/academic.utils.js";
const StateSchema = z.object({
    userInput: z.object({
        freeText: z.string(), // user query
        queryType: z.string().optional(),   // filled by LLM
        filters: z.record(z.any()).optional(), // dynamic filters
    }),
    user: z.object({
        id: z.string(),
        email: z.string().email(),
        role: z.enum(["admin", "teacher", "student"]),
    }),
    validRole: z.boolean().optional(),
    dbResult: z.any().optional(),
    llmParsed: z.any().optional(),
    llmResponse: z.string().optional(),
});
const IntentSchema = z.object({
    queryType: z
        .enum([
            "attendance_summary",
            "assignments_pending",
            "class_routine",
            "curriculum_overview",
            "student_profile",
            "teacher_schedule",
        ])
        .optional(),
    entity: z.string().optional(),
    filters: z.object({}).catchall(z.unknown()).optional(),
});
async function roleCheckNode(state) {
    const role = state.user.role;
    if (["admin", "teacher", "student"].includes(role)) {
        return { validRole: true };
    }
    return { validRole: false };
}
// LLM agent node
async function agentNode(state) {
    const userQuery = state.userInput.freeText;
    console.log("from agent node", state);
    const prompt = `
You are an **Academic Query Parser** for a school management AI system.

Your task:
- Analyze the user's question about students, teachers, attendance, classes, or assignments.
- Identify the most suitable "queryType" (from the allowed list below).
- Extract any useful "filters" (like student name, class, subject, or attendance condition).

Return a **pure JSON object** following this schema (no Markdown, no extra text):

{
  "queryType": "one of: attendance_summary | assignments_pending | class_routine | curriculum_overview | student_profile | teacher_schedule",
  "filters": {
    "key": "value"
  }
}

Mapping logic:
- If the question involves attendance → queryType = "attendance_summary"
- If it involves pending work or submissions → "assignments_pending"
- If it’s about class details or schedule → "class_routine"
- If it’s about curriculum or topics → "curriculum_overview"
- If it’s about a student’s personal info → "student_profile"
- If it’s about a teacher’s details or timetable → "teacher_schedule"

Format rules:
- Respond ONLY with JSON, no explanations or Markdown.
- Do not include extra fields like "entity" or "attributes".
- Always include both "queryType" and "filters" keys.

User query:
"${userQuery}"
`;
    ;
    const llm = new ChatNVDIA({
        modelName: "meta/llama-3.3-70b-instruct",
        temperature: 0.6,
        // streaming: true,
    });
    try {
        const thid = Date.now() + ""
        const response = await llm.invoke([{ role: "user", content: prompt }], { configurable: { thread_id: thid } });
        console.log("🙌Agent response", response.content)
        const parsed = JSON.parse(response.content);
        const valid = IntentSchema.parse(parsed);
        console.log("👌valid", valid)
        return { llmParsed: valid, userInput: { ...state.userInput, ...valid } };
    } catch (err) {
        console.log("👎invalid", err)
        throw err;
        return { llmResponse: "Sorry, I couldn't understand your academic query." };
    }
}
// Tool node — executes Mongo query based on intent
async function toolNode(state) {
    console.log("🧰 from tool node", state);

    const { queryType, filters = {}, entity } = state.userInput;
    const { role, id } = state.user;

    try {
        const { model, pipeline } = await buildQueryByType(queryType, filters, role, id, entity);

        if (!model || !pipeline) {
            console.warn("⚠️ buildQueryByType returned no model/pipeline");
            return { llmResponse: "Query not supported yet or failed to generate pipeline." };
        }

        console.log("✅ Executing query:", model.modelName, JSON.stringify(pipeline, null, 2));
        const result = await model.aggregate(pipeline);

        if (!result || result.length === 0) {
            return { llmResponse: "No data found for your query." };
        }

        return { dbResult: result };
    } catch (err) {
        console.error("❌ toolNode error:", err);
        return { llmResponse: `Error executing query: ${err.message}` };
    }
}

// Format node — summarization for human output
async function formatNode(state) {
    if (!state.dbResult) return { llmResponse: "No data found." };
    console.log("from format node", state);

    const summaryPrompt = `
    Your job is to generate clearly formatted **plain text** learning content (no Markdown or HTML).  

### 🧩 Output Format
Please format your final answer in simple, clean HTML (use <b>, <ul>, <li>, and <p> tags). Do NOT use Markdown or code blocks. Keep spacing neat.

---
Summarize the following academic data in short, human-readable text:
${JSON.stringify(state.dbResult)}
`;
    const llm = new ChatNVDIA({
        modelName: "speakleash/bielik-11b-v2.6-instruct",
        temperature: 0.25,
        streaming: true,
    });
    const summary = await llm.invoke([{ role: "user", content: summaryPrompt }]);
    return { llmResponse: summary.content };
}


export const chat = async (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    const initialState = {
        user: req.user,
        userInput: { freeText: req.body.prompt },
    };

    try {
        const graph = new StateGraph(StateSchema)
            .addNode("roleCheck", roleCheckNode)
            .addNode("agent", agentNode)
            .addNode("tool", toolNode)
            .addNode("format", formatNode)
            .addEdge("__start__", "roleCheck")
            .addConditionalEdges("roleCheck", (s) => (s.validRole ? "agent" : "__end__"))
            .addEdge("agent", "tool")
            .addEdge("tool", "format")
            .addEdge("format", "__end__")
            .compile();
        for await (const [msg, metadata] of await graph.stream(initialState, {
            streamMode: "messages",
        })) {
            console.log(metadata?.langgraph_node)
            if (msg?.content&&metadata?.langgraph_node==="format") {
                console.log(msg.content)
                res.write(`data: ${JSON.stringify({
                    type: "message",
                    node: metadata?.langgraph_node,
                    content: msg.content,
                })}\n\n`);
            }
        }
        res.end();
    } catch (err) {
        res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
        res.end();
    }
};