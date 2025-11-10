import {Router} from "express";
import { getCurriculumForClass, generateLessonPlan } from "../controller/curriculumController.js";
import { isVerifiedJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";


const router = Router();

router.route("/:classId").get(isVerifiedJWT, authorizeRoles("teacher","admin"), getCurriculumForClass);

router.route("/generate").post(isVerifiedJWT, authorizeRoles("teacher","admin"), generateLessonPlan);


// router.get("/:classId", verifyJWT, authorize("teacher","admin"), getCurriculumForClass);
// router.post("/generate", verifyJWT, authorize("teacher","admin"), generateLessonPlan);

export default router;
