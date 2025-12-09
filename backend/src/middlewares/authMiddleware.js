import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// authorization - xác minh người dùng là ai
export const protectedRoute = (req, res, next) => {
    try {
        // Lấy token từ header
        const authHeader = req.headers["authorization"];
        const token = authHeader && authHeader.split(" ")[1];
        if (!token) {
            return res
                .status(StatusCodes.UNAUTHORIZED)
                .json({ message: "No token provided" });
        }

        // Xác nhận token hợp lệ
        jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET,
            async (err, decodedUser) => {
                if (err) {
                    console.log(err);
                    return res
                        .status(StatusCodes.FORBIDDEN)
                        .json({ message: "Invalid token" });
                }

                // Tìm user
                const user = await User.findById(decodedUser.userId).select(
                    "-hashedPassword"
                );
                if (!user) {
                    return res
                        .status(StatusCodes.NOT_FOUND)
                        .json({ message: "User not found" });
                }

                // Trả user về trong req
                req.user = user;
                next();
            }
        );
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        return res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({ message: "Internal Server Error" });
    }
};
