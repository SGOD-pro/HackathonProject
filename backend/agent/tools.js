import * as z from "zod";
import { tool } from "langchain";
import { getClasses, getClassAttendanceReport, getMyClassesAndSubjects } from "../tools/index.js";

/** Admin + Teacher */
export const getClassesTool = tool(
  async ({}, { user }) => {
    return await getClasses({}, user);
  },
  {
    name: "get_classes",
    description: "Retrieve list of classes (teachers see only their own)",
    schema: z.object({}),
  }
);

/** Admin + Teacher */
export const getClassAttendanceTool = tool(
  async ({ classId, date }, { user }) => {
    return await getClassAttendanceReport({ classId, date }, user);
  },
  {
    name: "get_class_attendance",
    description: "Get attendance for a class (teacher limited to their classes)",
    schema: z.object({
      classId: z.string(),
      date: z.string().optional(),
    }),
  }
);

/** Student only */
export const getMyClassesTool = tool(
  async ({}, { user }) => {
    return await getMyClassesAndSubjects({}, user);
  },
  {
    name: "get_my_classes",
    description: "For students: list their enrolled classes and subjects.",
    schema: z.object({}),
  }
);
