// src/controllers/chat.js
import { createRoleAgent } from "../agent/index.js";
import { loadUserMemory, saveUserMemory } from "../utils/aiMemory.js";
export async function streamAgentChat(req, res) {
    const user = req.user; // from JWT middleware
    const { message } = req.body;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    const memoryContext = await loadUserMemory(user);
    try {
        const agent = createRoleAgent(user);
        const stream = await agent.stream(
            {
                messages: [
                    ...memoryContext, { role: "user", content: message }]
            },
            { streamMode: "messages", context: { userId: user._id.toString(), role: user.role } }
        );
        let finalResponse = "";
        for await (const [token, metadata] of stream) {
            // if (token.content.trim() == "") continue;
            finalResponse += token.content;
            res.write(`data: ${JSON.stringify({ type: "message", content: token.content })}\n\n`);
        }
        // ✅ Consume LangChain stream properly
        // for await (const chunk of stream) {
        //     console.log(chunk)
        //     const latestMessage = chunk?.messages?.at(-1);

        //     if (latestMessage?.content) {
        //         res.write(
        //             `data: ${JSON.stringify({
        //                 type: "message",
        //                 content: latestMessage.content,
        //             })}\n\n`
        //         );
        //     } else if (latestMessage?.tool_calls?.length) {
        //         const toolNames = latestMessage.tool_calls.map((t) => t.name);
        //         console.log(toolNames)
        //         res.write(
        //             `data: ${JSON.stringify({
        //                 type: "tool_call",
        //                 tools: toolNames,
        //             })}\n\n`
        //         );
        //     }
        // }
        // 🧠 Save this interaction
        await saveUserMemory(user, message, finalResponse);

        res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
    } catch (error) {
        console.error("❌ Stream error:", error);
        res.write(
            `data: ${JSON.stringify({ type: "error", message: error.message })}\n\n`
        );
    } finally {
        res.end();
    }
}
