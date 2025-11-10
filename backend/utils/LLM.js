
import { ChatOpenAI } from "@langchain/openai";

export class ChatNVDIA extends ChatOpenAI {
    constructor({
        model = "openai/gpt-oss-120b",
        temperature = 0.6,
        streaming = false,
        maxTokens = 5005,
        callbacks,
    }) {
        super({
            model,
            temperature,
            streaming,
            maxTokens,
            callbacks,
            apiKey: process.env.NIM_API,
            maxRetries: 3,
            configuration: {
                baseURL: process.env.NIM_URL
            },
        });
    }
    // async *_streamResponseChunks(input, options) {
    // // 👇 sanitize NVIDIA-style fields
    // for await (const chunk of super._streamResponseChunks(input, options)) {
    //   if (chunk && typeof chunk === "object") {
    //     delete chunk.total_tokens;
    //     delete chunk.completion_tokens;
    //     delete chunk.prompt_tokens;
    //   }
    //   yield chunk;
    // }
  // }
}

// const llm = new ChatNVDIA({});
// export default llm;