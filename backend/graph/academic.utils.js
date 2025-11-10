// src/graph/academic.utils.js
import { z } from "zod";
import { AttendanceModel, AssessmentModel, StudentModel, TeacherModel, ClassModel, CurriculumModel } from "../models/index.js";
import mongoose from "mongoose";
import { ChatNVDIA } from "../utils/LLM.js";




/**
 * Smart academic query builder.
 * - If queryType is known → return static pipeline
 * - Else if entity/filters exist → auto-generate pipeline via LLM
 */
export async function buildQueryByType(queryType, filters = {}, role, userId, entity) {
  // ✅ Case 1: Known static queries
  switch (queryType) {
    case "attendance_summary":
      return {
        model: AttendanceModel,
        pipeline: [
          { $unwind: "$records" },
          { $match: { ...buildAttendanceFilter(filters, role, userId) } },
          {
            $group: {
              _id: "$records.studentId",
              totalDays: { $sum: 1 },
              presentDays: {
                $sum: {
                  $cond: [{ $eq: ["$records.status", "present"] }, 1, 0],
                },
              },
              absentDays: {
                $sum: {
                  $cond: [{ $eq: ["$records.status", "absent"] }, 1, 0],
                },
              },
              lateDays: {
                $sum: {
                  $cond: [{ $eq: ["$records.status", "late"] }, 1, 0],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              studentId: "$_id",
              presentPercent: {
                $multiply: [
                  { $divide: ["$presentDays", "$totalDays"] },
                  100,
                ],
              },
              presentDays: 1,
              absentDays: 1,
              lateDays: 1,
              totalDays: 1,
            },
          },
          {
            $lookup: {
              from: "students",
              localField: "studentId",
              foreignField: "_id",
              as: "student",
            },
          },
          { $unwind: "$student" },
          {
            $project: {
              studentName: "$student.name",
              rollNo: "$student.rollNo",
              classId: "$student.classId",
              presentPercent: 1,
              presentDays: 1,
              absentDays: 1,
              lateDays: 1,
            },
          },
        ],
      };

    case "assignments_pending":
      return {
        model: AssessmentModel,
        pipeline: [
          { $match: { status: "pending", ...buildAssignmentFilter(filters, role, userId) } },
          {
            $lookup: {
              from: "classes",
              localField: "classId",
              foreignField: "_id",
              as: "class",
            },
          },
          {
            $lookup: {
              from: "teachers",
              localField: "createdBy",
              foreignField: "_id",
              as: "teacher",
            },
          },
          { $unwind: { path: "$teacher", preserveNullAndEmptyArrays: true } },
          {
            $project: {
              title: 1,
              subject: 1,
              dueDate: 1,
              "class.name": 1,
              "teacher.name": 1,
            },
          },
          { $sort: { dueDate: 1 } },
        ],
      };

    case "class_routine":
      return {
        model: ClassModel,
        pipeline: [
          { $match: { ...buildClassFilter(filters, role, userId) } },
          {
            $lookup: {
              from: "teachers",
              localField: "teacherId",
              foreignField: "_id",
              as: "teacher",
            },
          },
          {
            $lookup: {
              from: "students",
              localField: "students",
              foreignField: "_id",
              as: "students",
            },
          },
          {
            $project: {
              name: 1,
              section: 1,
              "teacher.name": 1,
              subjects: 1,
              "students.name": 1,
              "students.rollNo": 1,
            },
          },
        ],
      };

    case "curriculum_overview":
      return {
        model: CurriculumModel,
        pipeline: [
          { $match: { ...buildCurriculumFilter(filters, role, userId) } },
          {
            $lookup: {
              from: "classes",
              localField: "classId",
              foreignField: "_id",
              as: "class",
            },
          },
          { $unwind: "$class" },
          {
            $lookup: {
              from: "teachers",
              localField: "lastUpdatedBy",
              foreignField: "_id",
              as: "teacher",
            },
          },
          {
            $project: {
              subject: 1,
              "topics.title": 1,
              "topics.week": 1,
              "topics.description": 1,
              "class.name": 1,
              "teacher.name": 1,
              updatedAt: 1,
            },
          },
        ],
      };

    case "student_profile":
      return {
        model: StudentModel,
        pipeline: [
          { $match: buildStudentFilter(filters, role, userId) },
          {
            $lookup: {
              from: "classes",
              localField: "classId",
              foreignField: "_id",
              as: "class",
            },
          },
          { $unwind: "$class" },
          {
            $project: {
              name: 1,
              rollNo: 1,
              parentEmail: 1,
              "class.name": 1,
              "class.section": 1,
              "class.subjects": 1,
            },
          },
        ],
      };

    case "teacher_schedule":
      return {
        model: TeacherModel,
        pipeline: [
          { $match: buildTeacherFilter(filters, role, userId) },
          {
            $lookup: {
              from: "classes",
              localField: "_id",
              foreignField: "teacherId",
              as: "classes",
            },
          },
          {
            $project: {
              name: 1,
              email: 1,
              subjects: 1,
              "classes.name": 1,
              "classes.section": 1,
              "classes.subjects": 1,
            },
          },
        ],
      };
  }

  // ✅ Case 2: Unknown queryType → LLM pipeline generator
  if (entity) {
    const modelMap = {
      student: StudentModel,
      attendance: AttendanceModel,
      teacher: TeacherModel,
      class: ClassModel,
    };

    const model = modelMap[entity.toLowerCase()] || StudentModel;
    const llm = new ChatNVDIA({
      model: "meta/llama-3.2-1b-instruct",
      temperature: 0.4,
      streaming: true,
    });

    const prompt = `
You are a MongoDB aggregation pipeline generator.
Given entity "${entity}" and filters ${JSON.stringify(filters)},
generate a MongoDB aggregation pipeline (as JSON array).

Do NOT include explanations or markdown, only valid JSON.
`;

    const res = await llm.invoke([{ role: "user", content: prompt }]);
    try {
      const pipeline = JSON.parse(res.content);
      return { model, pipeline };
    } catch {
      return { model, pipeline: [{ $match: {} }] };
    }
  }

  return {};
}

// 🧱 Helper filters (same as before)
function buildAttendanceFilter(filters, role, userId) {
  const match = {};
  if (filters.classId)
    match.classId = new mongoose.Types.ObjectId(filters.classId);
  if (filters.dateFrom || filters.dateTo) {
    match.date = {};
    if (filters.dateFrom) match.date.$gte = new Date(filters.dateFrom);
    if (filters.dateTo) match.date.$lte = new Date(filters.dateTo);
  }
  if (filters.studentId)
    match["records.studentId"] = new mongoose.Types.ObjectId(filters.studentId);
  if (role === "student")
    match["records.studentId"] = new mongoose.Types.ObjectId(userId);
  if (role === "teacher")
    match.teacherId = new mongoose.Types.ObjectId(userId);
  return match;
}



function buildAssignmentFilter(filters, role, userId) {
  const match = {};
  if (filters.classId)
    match.classId = new mongoose.Types.ObjectId(filters.classId);
  if (filters.subject) match.subject = filters.subject;

  if (role === "teacher")
    match.createdBy = new mongoose.Types.ObjectId(userId);

  return match;
}

function buildClassFilter(filters, role, userId) {
  const match = {};
  if (filters.classId)
    match._id = new mongoose.Types.ObjectId(filters.classId);
  if (filters.name) match.name = filters.name;

  if (role === "teacher")
    match.teacherId = new mongoose.Types.ObjectId(userId);

  if (role === "student") {
    // get student class id first via filters
    if (filters.classId)
      match._id = new mongoose.Types.ObjectId(filters.classId);
  }

  return match;
}

function buildCurriculumFilter(filters, role, userId) {
  const match = {};
  if (filters.classId)
    match.classId = new mongoose.Types.ObjectId(filters.classId);
  if (filters.subject) match.subject = filters.subject;

  if (role === "teacher")
    match.lastUpdatedBy = new mongoose.Types.ObjectId(userId);

  return match;
}

function buildStudentFilter(filters, role, userId) {
  const match = {};
  if (filters.studentId)
    match._id = new mongoose.Types.ObjectId(filters.studentId);
  if (filters.classId)
    match.classId = new mongoose.Types.ObjectId(filters.classId);

  if (role === "student") match.userId = new mongoose.Types.ObjectId(userId);

  return match;
}

function buildTeacherFilter(filters, role, userId) {
  const match = {};
  if (filters.teacherId)
    match._id = new mongoose.Types.ObjectId(filters.teacherId);
  if (filters.email) match.email = filters.email;

  if (role === "teacher") match.userId = new mongoose.Types.ObjectId(userId);

  return match;
}
