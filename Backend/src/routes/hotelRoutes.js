
import express from "express";

import {
    createHotel,
    getHotels,
    getHotelsByDestination
} from "../controllers/hotelController.js";

import { protect, admin } from "../middlewares/auth.js";

const router = express.Router();

// Public routes
router.get("/", getHotels);

// Get hotels by destination
router.get("/destination/:id", getHotelsByDestination);

// Admin only route
router.post("/", protect, admin, createHotel);

export default router;
