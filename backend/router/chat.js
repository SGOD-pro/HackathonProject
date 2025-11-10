import express from "express";
import { isVerifiedJWT } from "../middleware/auth.middleware.js";
import { streamAgentChat } from "../controller/chat.js";

const router = express.Router();
router.post("/stream", isVerifiedJWT, streamAgentChat);
export default router;