import * as z from "zod";
import { createAgent, createMiddleware, tool } from "langchain";
import { ChatNVDIA } from "../utils/LLM.js"; // you’re already extending this for NVIDIA
import ClassModel from "../models/class.js";

// ---- 1️⃣ Define your backend query tools ----
export const getStudentPerformance = tool(
    async ({ classId }, { context }) => {
        const user = context?.user;
        let targetClassId = classId;

        // auto infer for teacher
        if (!targetClassId && user?.role === "teacher") {
            const teacherClass = await ClassModel.findOne({ teacherId: user._id });
            if (!teacherClass) return "I couldn’t find any class linked to your account.";
            targetClassId = teacherClass._id;
        }

        if (!targetClassId) return "Class not specified or found.";

        const students = await Student.find({ classId: targetClassId });
        if (!students.length) return "No students found.";

        // placeholder logic for now
        const weakStudents = students.slice(0, 2).map(s => s.name);
        return `Students performing poorly: ${weakStudents.join(", ")}.`;
    },
    {
        name: "get_student_performance",
        description: `Get the list of students performing poorly in a class.
If no classId is provided, use the teacher's class automatically from context.`,
        schema: z.object({
            classId: z.string().nullable().optional(),  // ✅ Updated line
        })
    }
);
// Admin + Teacher: get classes
const getClasses = tool(
    async () => {
        // call your DB or backend endpoint
        return "List of classes retrieved (mock example)";
    },
    {
        name: "get_classes",
        description: "Retrieve all classes (admin or teacher)",
        schema: z.object({}),
    }
);

// Teacher + Admin: attendance
const getAttendance = tool(
    async ({ classId }) => {
        return `Attendance report for class ${classId}`;
    },
    {
        name: "get_attendance",
        description: "Get class attendance report",
        schema: z.object({ classId: z.string() }),
    }
);

// Student only
const getMySubjects = tool(
    async ({ studentId }) => {
        return `Subjects enrolled for student ${studentId}`;
    },
    {
        name: "get_my_subjects",
        description: "Get the subjects the logged-in student is enrolled in",
        schema: z.object({ studentId: z.string() }),
    }
);

// ---- 2️⃣ Role-to-tool map ----
export const roleToolMap = {
    admin: [getClasses, getAttendance, getStudentPerformance],
    teacher: [getClasses, getAttendance, getStudentPerformance],
    student: [getMySubjects],
};
// ---- 3️⃣ Middleware: dynamic system prompt per role ----
const dynamicPrompt = createMiddleware({
    name: "DynamicPrompt",
    wrapModelCall: (req, handler) => {
        const { userRole } = req.context || {};
        const basePrompt =
            "You are a school assistant AI that helps with academic queries. " +
            "Use tools only for data retrieval. Never expose passwords or private info. " +
            "If a user requests data you can’t access, say 'Sorry, I cannot help with that.'";

        let rolePrompt = "";
        if (userRole === "admin")
            rolePrompt =
                "You are an admin. You can access all classes, teachers, and student performance data.";
        else if (userRole === "teacher")
            rolePrompt =
                "You are a teacher. You can only access classes you teach, student performance of those classes, and attendance reports.";
        else if (userRole === "student")
            rolePrompt =
                "You are a student. You can only view your own class and enrolled subjects.";

        return handler({ ...req, systemPrompt: `${basePrompt}\n${rolePrompt}` });
    },
});

// ---- 4️⃣ Simple agent creator ----
const contextSchema = z.object({
    userId: z.string(),
    role: z.enum(["admin", "teacher", "student"]),
});
export function createRoleAgent(user) {
    // You can replace ChatOpenAI with your ChatNVDIA subclass
    const model = new ChatNVDIA({
        model: "openai/gpt-oss-120b", // or your NIM model
        temperature: 0.4,
        streaming: true
    });

    const basePrompt =
        "You are a helpful AI assistant for a school management system. " +
        "Always respect user role permissions. Use tools only when relevant.";

    const rolePrompt = (() => {
        switch (user.role) {
            case "admin":
                return "You are an admin. You can access performance, attendance, and class data for all users.";
            case "teacher":
                return "You are a teacher. You can access attendance and performance for your own classes only. Infer class automatically from teacher ID when possible.";
            case "student":
                return "You are a student. You can only view your own class subjects and personal performance.";
            default:
                return "You are a guest user with limited access.";
        }
    })();

    const tools = (() => {
        if (user.role === "admin") return [getAttendance, getClasses, getStudentPerformance];
        if (user.role === "teacher") return [getAttendance, getClasses, getStudentPerformance];
        if (user.role === "student") return [getClasses];
        return [];
    })();

    const systemPrompt = `${basePrompt}\n${rolePrompt}`;


    // const tools = roleToolMap[user.role] || [];

    const agent = createAgent({
        model,
        tools,
        systemPrompt,
        middleware: [dynamicPrompt],
        contextSchema,
    });

    return agent;
}
