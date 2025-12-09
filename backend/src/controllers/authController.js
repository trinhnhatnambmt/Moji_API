import { StatusCodes } from "http-status-codes";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Session from "../models/Session.js";

const ACCESS_TOKEN_TTL = "30m";
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000;

export const signUp = async (req, res) => {
    try {
        const { username, password, email, firstName, lastName } = req.body;
        if (!username || !password || !email || !firstName || !lastName) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                message: "Missing required fields",
            });
        }

        // Check username existence
        const duplicate = await User.findOne({ username });
        if (duplicate) {
            return res
                .status(StatusCodes.CONFLICT)
                .json({ message: "Username already taken" });
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // create user
        await User.create({
            username,
            hashedPassword,
            email,
            displayName: `${firstName} ${lastName}`,
        });

        // return
        return res.sendStatus(StatusCodes.CREATED);
    } catch (error) {
        console.error("Error during sign up:", error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Internal server error during sign up",
        });
    }
};

export const signIn = async (req, res) => {
    try {
        // Lấy inputs
        const { username, password } = req.body;
        console.log("🚀 ~ signIn ~ username, password:", username, password);

        if (!username || !password) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                message: "Missing username or password",
            });
        }

        // Lấy hashed password từ DB để so sánh với password input

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                message: "Invalid username or password",
            });
        }

        // Kiểm tra password
        const passwordCorrect = await bcrypt.compare(
            password,
            user.hashedPassword
        );

        if (!passwordCorrect) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                message: "Invalid username or password",
            });
        }

        // Nếu khớp, tạo accessToken với JWT
        const accessToken = jwt.sign(
            {
                userId: user._id,
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: ACCESS_TOKEN_TTL,
            }
        );

        // Tạo refreshToken
        const refreshToken = crypto.randomBytes(64).toString("hex");

        // Tạo session mới để lưu refreshToken
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL),
        });

        // Trả refreshToken về trong cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "none", // Backend, FE deploy on different domain
            maxAge: REFRESH_TOKEN_TTL,
        });

        // Trả accessToken về trong res
        return res.status(StatusCodes.OK).json({
            message: `User ${user.displayName} is logged in`,
            accessToken,
        });
    } catch (error) {
        console.error("Error during sign in:", error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Internal server error during sign in",
        });
    }
};

export const signOut = async (req, res) => {
    try {
        // Lấy refreshToken từ cookie
        const token = req.cookies?.refreshToken;
        if (token) {
            // Xóa refreshToken trong Session
            await Session.deleteOne({ refreshToken: token });
            // Xóa cookie
            res.clearCookie("refreshToken");
        }

        return res.status(StatusCodes.NO_CONTENT);
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Internal server error ",
        });
    }
};
