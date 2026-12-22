import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";

// Protect routes
export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized, no token"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await UserModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// Admin authorization
export const admin = (req, res, next) => {
    if (req.user?.role === "admin") {
        return next();
    }

    return res.status(403).json({
        message: "Access denied. Admin only."
    });
};