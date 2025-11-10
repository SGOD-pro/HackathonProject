// src/graph/academic.state.js
import { z } from "zod";

export const StateSchema = z.object({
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
