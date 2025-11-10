import mongoose from "mongoose";

const AILogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  prompt: String,
  response: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("aILogs", AILogSchema);
