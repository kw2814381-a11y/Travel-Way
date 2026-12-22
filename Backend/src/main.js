
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import destinationRoutes from "./routes/destinationRoutes.js";
import hotelRoutes from "./routes/hotelRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import itineraryRoutes from "./routes/itineraryRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import currencyRoutes from "./routes/currencyRoutes.js";
import passportRoutes from "./routes/passportRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import startBookingReminderJob from "./jobs/bookingReminderJob.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.set("io", io);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/itineraries", itineraryRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/currency", currencyRoutes);
app.use("/api/passports", passportRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);

app.get("/", (req, res) => {
    res.send("Backend is working");
});

app.use((error, req, res, next) => {
    console.log("Server Error:", error.message);

    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "File size must not exceed 5 MB"
        });
    }

    if (error.name === "MulterError") {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.message === "Only PDF, JPG, and PNG files are allowed") {
        return res.status(400).json({
            message: error.message
        });
    }

    return res.status(500).json({
        message: "Internal server error"
    });
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("joinHotel", (hotelId) => {
        socket.join(hotelId);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");

        startBookingReminderJob();

        server.listen(5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error.message);
    });
