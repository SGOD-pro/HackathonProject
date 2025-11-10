// src/tools/index.js
import Class from "../models/class.js";
import Attendance from "../models/attendence.js";
import Student from "../models/student.js";
import teachers from "../models/teachers.js";

/**
 * Admin + Teacher
 * Return all classes (teacher gets only their own)
 */
export async function getClasses(_, user) {
  const filter = {};

  const teacher = await teachers.findOne({ userId: user._id })
  if (user.role === "teacher") {
    filter.teacherId = teacher._id;
  }
  const classes = await Class.find(filter)
    .select("name section subjects teacherId students")
    .populate({ path: "teacherId", select: "name email" })
    .lean();

  return classes;
}

/**
 * Admin + Teacher
 * Attendance report by class & optional date
 */
export async function getClassAttendanceReport({ classId, date }, user) {
  const cls = await Class.findById(classId).select("teacherId name").lean();
  if (!cls) throw new Error("Class not found");

  if (user.role === "teacher" && String(cls.teacherId) !== String(user._id)) {
    throw new Error("Access denied for this class");
  }

  const filter = { classId };
  if (date) {
    const d = new Date(date);
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end = new Date(d.setHours(23, 59, 59, 999));
    filter.date = { $gte: start, $lte: end };
  }

  const records = await Attendance.find(filter)
    .select("date records")
    .populate({
      path: "records.studentId",
      select: "name rollNo",
    })
    .lean();

  return records.map(r => ({
    date: r.date,
    records: r.records.map(rec => ({
      studentId: rec.studentId._id,
      name: rec.studentId.name,
      rollNo: rec.studentId.rollNo,
      status: rec.status,
    })),
  }));
}

/**
 * Student only
 * Returns enrolled class + subjects
 */
export async function getMyClassesAndSubjects(_, user) {
  if (user.role !== "student") throw new Error("Not authorized");

  const student = await Student.findOne({ userId: user._id })
    .populate({ path: "classId", select: "name section subjects" })
    .select("rollNo classId")
    .lean();

  if (!student) throw new Error("Student not found");

  return {
    rollNo: student.rollNo,
    class: student.classId?.name,
    subjects: student.classId?.subjects || [],
  };
}
