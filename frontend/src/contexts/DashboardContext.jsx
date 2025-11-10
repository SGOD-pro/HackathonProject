import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../utils/FetchClass";
import { useAuth } from "./AuthContext";

const DashboardContext = createContext();

export function DashboardProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const token = localStorage.getItem("token");
    const [stats, setStats] = useState({});
    const [attendance, setAttendance] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [curriculum, setCurriculum] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // const [attendenceRecords, setAttendenceRecords] = useState([]);
    // ===============================
    // 🔹 Fetch Dashboard Stats
    // ===============================
    const fetchDashboardStats = useCallback(async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const data = await api.get("/dashboard/stats", { "Authorization": `Bearer ${token}` });
            setStats(data);
            console.log(data)
        } catch (err) {
            console.error("Failed to fetch dashboard stats:", err);
            setError("Unable to load dashboard stats");
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    // ===============================
    // 🔹 Fetch All Teachers
    // ===============================
    const fetchAllTeachers = useCallback(async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const data = await api.get("/admin/all-teachers", { "Authorization": `Bearer ${token}` });
            setTeachers(data.teachers);
            console.log("all teachers ", data.teachers)
        } catch (err) {
            console.error("Failed to fetch dashboard stats:", err);
            setError("Unable to load dashboard stats");
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);


    //TODO: ADD TEACHERS FUNCTION

    const fetchClasses = useCallback(async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const data = await api.get(`/attendance/get-classes`, { "Authorization": `Bearer ${token}` });
            setClasses(data.classes);
            console.log("classes ", data.classes)
        } catch (err) {
            console.error("Failed to fetch dashboard stats:", err);
            setError("Unable to load dashboard stats");
        } finally {
            setLoading(false);
        }
    })


    const fetchSubjects = useCallback(async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const data = await api.get(`/dashboard/subjects`, { "Authorization": `Bearer ${token}` });
            setSubjects(data);
            console.log("subjects ", data)
        } catch (err) {
            console.error("Failed to fetch dashboard stats:", err);
            setError("Unable to load dashboard stats");
        } finally {
            setLoading(false);
        }
    })
    // ===============================
    // 🔹 Fetch Attendance
    // ===============================
    const fetchAttendance = useCallback(async (classId, date = new Date()) => {
        try {
            setLoading(true);
            const formattedDate = new Date(date).toISOString().split("T")[0];
            const data = await api.get(
                `/attendance/class?classId=${classId}&date=${formattedDate}`,
                { "Authorization": `Bearer ${token}` }
            );
            console.log("fetchAttendance", data)
            setAttendance(data.records || []);
            return data;
        } catch (err) {
            console.error("Failed to fetch attendance:", err);
            setError("Unable to fetch attendance");
        } finally {
            setLoading(false);
        }
    }, []);

    // ===============================
    // 🔹 Mark Attendance
    // ===============================
    const markAttendance = useCallback(async (classId, records) => {
        console.log("markAttendance", classId, records)
        try {
            setLoading(true);
            const data = await api.post(
                "/attendance/mark",
                { classId, date: new Date(), records },
                { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
            );
            setAttendance(data.attendance?.records || []);
            return data;
        } catch (err) {
            console.error("Failed to mark attendance:", err);
            setError("Unable to mark attendance");
        } finally {
            setLoading(false);
        }
    }, []);

    // ===============================
    // 🔹 Fetch Curriculum
    // ===============================
    const fetchCurriculum = useCallback(async (classId) => {
        try {
            setLoading(true);
            const data = await api.get(`/curriculum/${classId}`, {"Authorization": `Bearer ${token}` });
            setCurriculum(data.curriculum || []);
        } catch (err) {
            console.error("Failed to load curriculum:", err);
            setError("Unable to load curriculum");
        } finally {
            setLoading(false);
        }
    }, []);

    // ===============================
    // 🔹 Generate Lesson Plan (AI)
    // ===============================
    const generateLessonPlan = useCallback(async (payload) => {
        try {
            setLoading(true);
            const data = await api.post("/curriculum/generate", payload, {"Authorization": `Bearer ${token}` });
            // Update curriculum state
            setCurriculum((prev) =>
                prev.map((c) =>
                    c.subject === payload.subject ? data.curriculum : c
                )
            );
            return data.lessonPlan;
        } catch (err) {
            console.error("AI generation failed:", err);
            setError("Failed to generate AI lesson plan");
        } finally {
            setLoading(false);
        }
    }, []);

    // ===============================
    // 🔹 Auto-fetch dashboard stats
    // ===============================
    useEffect(() => {
        if (isAuthenticated) fetchDashboardStats();
    }, [isAuthenticated, fetchDashboardStats]);

    return (
        <DashboardContext.Provider
            value={{
                stats,
                teachers,
                classes,
                subjects,
                attendance,
                curriculum,
                loading,
                error,

                fetchDashboardStats,
                fetchAttendance,
                markAttendance,
                fetchCurriculum,
                generateLessonPlan,
                fetchAllTeachers,
                fetchClasses,
                fetchSubjects
            }}
        >
            {children}
        </DashboardContext.Provider>
    );
}

export function useDashboard() {
    const ctx = useContext(DashboardContext);
    if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
    return ctx;
}
