import {Router} from "express"
import { Login ,Logout,AutoLogin} from "../controller/auth.js";
import {isVerifiedJWT} from "../middleware/auth.middleware.js";

const router=Router()

router.route("/login").post(Login)
router.route("/logout").post(isVerifiedJWT,Logout)
router.route("/refresh").post(isVerifiedJWT,AutoLogin)

export default router;