import AILog from "../models/ailogs.js";

/**
 * Load last few AI interactions for memory context.
 */
export async function loadUserMemory(user) {
  const logs = await AILog.find({ userId: user._id })
    .sort({ createdAt: -1 })
    .limit(8);

  return logs.map(log => ({
    role: "assistant",
    content: `Earlier you asked: "${log.prompt}". I replied: "${log.response}".`,
  }));
}

/**
 * Save the latest AI prompt + response to memory.
 */
export async function saveUserMemory(user, prompt, response) {
  try {
    await AILog.create({
      userId: user._id,
      prompt,
      response,
    });
  } catch (err) {
    console.error("❌ Failed to save AI log:", err);
  }
}
