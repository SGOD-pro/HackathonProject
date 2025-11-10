import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/user.js"
import asyncHandeler from "../utils/asyncHandeler.js";
import { apiErrors } from "../utils/ApiError.js";

const generateTokens = async (userId) => {
    try {
        const user = await User.findById(userId)

        const accToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        user.refreshToken = refreshToken;
        await user.save({ validationBeforeSave: false })
        return { accToken, refreshToken }
    } catch (error) {
        throw new apiErrors(500, "Some internal error occurs when generation access tokens.")
    }
}

const loginSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Invalid email format"),
    password: z
        .string()
        .min(6, "Password must be at least 6 characters long"),
});

const Login = asyncHandeler(async (req, res) => {

    console.log(req.body)
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        const errors = parsed.error.message;
        console.log(errors);
        throw new apiErrors(401, errors);
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email });
    if (!user) throw new apiErrors(404, "User not found");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
        throw new apiErrors(401, "Invalid credentials");

    const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_TOKEN_EXP }
    );
    res.cookie("token", token, {
        httpOnly: true,
        secure: true,
    })
    res.status(200).json({
        success: true,
        token,
        user: {
            id: user._id,
            email: user.email,
            role: user.role,
        },
    });


})

const Logout = asyncHandeler(async (req, res) => {
    res.cookie("token", "", {
        httpOnly: true,
        secure:true,
    })
    res.status(200).json({
        success: true,
        message: "Logout successful"
    })
})
const AutoLogin = asyncHandeler(async (req, res) => {
    const token = jwt.sign(
        { id: req.user._id, role: req.user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_TOKEN_EXP }
    );
    res.cookie("token", token, {
        httpOnly: true,
        secure: true,
    })
    res.status(200).json({
        success: true,
        token,
        user: {
            id: req.user._id,
            email: req.user.email,
            role: req.user.role,
        },
        message: "Auto login successful"
    });
})
export { Login, Logout, AutoLogin }