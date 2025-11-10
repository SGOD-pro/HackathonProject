import {Router} from "express";
import { getAttendanceByClass, markAttendance,getClasses } from "../controller/attendanceController.js";
import { isVerifiedJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.route('/class').get(isVerifiedJWT, authorizeRoles("admin","teacher"), getAttendanceByClass);

router.route('/mark').post(isVerifiedJWT, authorizeRoles("teacher","admin"), markAttendance);

router.route('/get-classes').get(isVerifiedJWT, authorizeRoles("admin","teacher"), getClasses);
// router.get("/class", verifyJWT, authorize("admin","teacher"), getAttendanceByClass); // query: ?classId=...&date=...
// router.post("/mark", verifyJWT, authorize("teacher","admin"), markAttendance);

export default router;
