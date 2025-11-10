import mongoose from "mongoose";

const AttendanceSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: "classes" },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "teachers" },
  records: [
    {
      _id:false,
      studentId: { type: mongoose.Schema.Types.ObjectId, ref: "students", required: true },status: { type: String, enum: ["Present", "Absent", "Late"], default: "Present" },
    },
  ],
});

export default mongoose.model("attendances", AttendanceSchema);