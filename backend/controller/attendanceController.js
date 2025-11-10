// attendanceController.js
import mongoose from "mongoose";
import Attendance from "../models/attendence.js";
import ClassModel from "../models/class.js";
import Student from "../models/student.js";
import asyncHandler from "../utils/asyncHandeler.js";
import teachers from "../models/teachers.js";

export const getAttendanceByClass = async (req, res) => {
  try {
    const { classId, date } = req.query;
    if (!classId) return res.status(400).json({ message: "classId required" });

    const d = date ? new Date(date) : new Date();

    // Compute local midnight in IST
    const start = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setUTCHours(23, 59, 59, 999);
    console.log(start, end);
    // 🔹 Find attendance via aggregate (joins students)
    const result = await Attendance.aggregate([
      {
        $match: {
          classId: new mongoose.Types.ObjectId(classId),
          date: { $gte: start, $lte: end },
        },
      },
      { $unwind: "$records" },
      {
        $lookup: {
          from: "students", // Mongo plural collection name
          localField: "records.studentId",
          foreignField: "_id",
          as: "studentInfo",
        },
      },
      { $unwind: "$studentInfo" },
      {
        $project: {
          _id: "$studentInfo._id",
          name: "$studentInfo.name",
          rollNo: "$studentInfo.rollNo",
          status: "$records.status",
          classId: 1,
          date: 1,
        },
      },
    ]);
    console.log(result)
    if (!result || result.length === 0) {
      const students = await Student.find({ classId })
        .select("name rollNo")
        .lean();

      const emptyRecords = students.map((s) => ({
        _id: s._id,
        name: s.name,
        rollNo: s.rollNo,
        status: "absent",
      }));

      return res.json({
        date: start,
        classId,
        records: emptyRecords,
        exists: false,
      });
    }

    return res.json({
      date: start,
      classId,
      records: result,
      exists: true,
    });
  } catch (err) {
    console.error("Error in getAttendanceByClass:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const markAttendance = async (req, res) => {
  try {
    const { classId, date, records } = req.body;
    console.log(req.body)
    if (!classId || !records) return res.status(400).json({ message: "classId and records required" });

    const start = date ? new Date(date) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    // Upsert attendance for the day
    const att = await Attendance.findOneAndUpdate(
      { classId, date: { $gte: start, $lte: end } },
      {
        $set: {
          teacherId: req.user._id,
          date: start,
          records: records.map(r => ({ studentId: r._id, status: r.status })),
        },
      },
      { upsert: true, new: true }
    );
    console.log(att)
    res.json({ message: "Attendance saved", attendance: att });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const getClasses = asyncHandler(async (req, res) => {
  console.log(req.user)
  const role = req.user.role
  const teacherId = req.user._id;
  const query = {};
  if (role === "teacher") {
    const teacher = await teachers.findOne({ userId: teacherId });
    console.log(teacherId, teacher)
    if (teacher) {
      query.teacherId = teacher._id
    } else {
      res.json({ classes: [] });
      return;
    }
  }
  console.log(query)
  const classes = await ClassModel.find(query).lean();
  res.json({ classes: classes });
})
