// dashboardController.js
import ClassModel from "../models/class.js";
import Student from "../models/student.js";
import Teacher from "../models/teachers.js";
import Attendance from "../models/attendence.js";
import teachers from "../models/teachers.js";
import { apiResponce } from "../utils/ApiResponse.js";


export const getDashboardStats = async (req, res) => {
    try {
        // total students
        const totalStudents = await Student.countDocuments();

        // FIXME: FETCH ALL TEACHERS AND CLASSES NOT JUST COUNT
        const totalTeachers = await Teacher.countDocuments();
        const totalClasses = await ClassModel.countDocuments();

        // active classes
        const activeClasses = await ClassModel.countDocuments();

        // today's attendance %
        // calculate across all attendance records for today
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setHours(23, 59, 59, 999);

        const todaysAttendances = await Attendance.find({ date: { $gte: start, $lte: end } });

        let present = 0;
        let total = 0;

        for (const att of todaysAttendances) {
            for (const r of att.records) {
                total += 1;
                if (r.status === "Present") present += 1;
            }
        }

        const todaysAttendancePct = total === 0 ? 0 : Math.round((present / total) * 100 * 10) / 10; // one decimal

        return res.json({
            totalStudents,
            totalTeachers,
            activeClasses,
            todaysAttendancePct,
            totalClasses
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};          


export const getSubjects = async (req, res) => {
    try {
        const id = String(req.user._id)
        console.log(req.user._id)
        let result = await teachers.findOne({ userId: id }).distinct("subjects")
        console.log("teacher", result)
        if (!result) {
            result = await teachers.distinct("subjects")
        }
        return res.status(200).json(result)
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};