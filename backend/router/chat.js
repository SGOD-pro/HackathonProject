import express from "express";
import { isVerifiedJWT } from "../middleware/auth.middleware.js";
import { chat } from "../controller/chat.js";

const router = express.Router();
router.post("/stream", isVerifiedJWT, chat);
export default router;