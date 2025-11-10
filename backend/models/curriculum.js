import mongoose from "mongoose";

const CurriculumSchema = new mongoose.Schema({
  classId: { type: mongoose.Schema.Types.ObjectId, ref: "classes" },
  subject: { type: String, required: true },
  topics: [
    {
      title: String,
      description: String,
      week: Number,
      aiSuggestedPlan: String, // from AI assistant
    },
  ],
  lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "teachers" },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("curriculums", CurriculumSchema);
