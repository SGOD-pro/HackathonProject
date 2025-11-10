// Start coding here
import mongoose from "mongoose";

const TeacherSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    subjects: [{ type: String }],
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("teachers", TeacherSchema);
