import { Router } from "express";
import { getDashboardStats,getSubjects } from "../controller/dashboardController.js";
import { isVerifiedJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();
router.route("/stats").get(isVerifiedJWT, authorizeRoles("admin", "teacher"), getDashboardStats);
router.route("/subjects").get(isVerifiedJWT, authorizeRoles("admin", "teacher"), getSubjects);

export default router;
