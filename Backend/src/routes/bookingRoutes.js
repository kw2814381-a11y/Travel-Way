
import express from "express";

import {
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking,
    getDashboardStats
} from "../controllers/bookingController.js";

import { protect, admin } from "../middlewares/auth.js";

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.put("/:id/cancel", protect, cancelBooking);

router.get("/dashboard-stats", protect, admin, getDashboardStats);
router.get("/", protect, admin, getAllBookings);

export default router;
