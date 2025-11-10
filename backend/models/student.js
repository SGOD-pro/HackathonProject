// Start coding hereimport mongoose from "mongoose";
import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    name: { type: String, required: true },
    rollNo: { type: String, required: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: "classes" },
    parentEmail: String,
    attendance: [{ type: mongoose.Schema.Types.ObjectId, ref: "attendances" }],
    createdAt: { type: Date, default: Date.now },
});

const StudetModel=mongoose.model("students", StudentSchema);
export default StudetModel
