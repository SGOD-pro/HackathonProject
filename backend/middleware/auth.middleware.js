import  User  from "../models/user.js";
import { apiErrors } from "../utils/ApiError.js";
import asyncHandeler from "../utils/asyncHandeler.js";
import jwt from "jsonwebtoken";
export const isVerifiedJWT = asyncHandeler(async (req, _, next) => {
    try {
        // console.log(req.cookies, req.header('Authorization'))
        const token = req.cookies?.token || req.header('Authorization')?.replace("Bearer ", "")
        if (!token) {
            throw new apiErrors(401, "Unautorized request")
        }
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decodedToken?.id).select('-password -token');

        if (!user) {
            throw new apiErrors(401, "Invalid access token")
        }
        req.user = user
        next()
    } catch (error) {
        throw new apiErrors(401, error.message || "Invalid access token")
    }
})