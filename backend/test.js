import { z } from "zod";

const IntentSchema = z.object({
  queryType: z
    .enum([
      "attendance_summary",
      "assignments_pending",
      "class_routine",
      "curriculum_overview",
      "student_profile",
      "teacher_schedule",
    ])
    .optional(),
  entity: z.string().optional(),
  filters: z.object({}).catchall(z.unknown()).optional(),
});

const valid = IntentSchema.safeParse({
  queryType: "attendance_summary",
  filters: {
    attendance: "low",
  },
});

console.log(valid);
