import mongoose from "mongoose";

const AssignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  subject: String,
  dueDate: Date,
  classId: { type: mongoose.Schema.Types.ObjectId, ref: "classes" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "teachers" },
  aiGenerated: { type: Boolean, default: false },
  aiPrompt: String,
  questions: [
    {
      question: String,
      answer: String,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("assignments", AssignmentSchema);
