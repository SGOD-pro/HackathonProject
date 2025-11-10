import mongoose from "mongoose";

const ClassSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., "10A"
  section: String,
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "teachers" },
  subjects: [{ name: String, code: String }],
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: "students" }],
});

const ClassModel= mongoose.model("classes", ClassSchema);
export default ClassModel;