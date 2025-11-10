import {Router} from "express";
import { getAllTeachers } from "../controller/adminController.js";
import { isVerifiedJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.route("/all-teachers").get(isVerifiedJWT, authorizeRoles("admin"), getAllTeachers);

export default router;
