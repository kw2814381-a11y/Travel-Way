
import express from "express";

import {
    createReview,
    getHotelReviews,
    updateReview,
    deleteReview
} from "../controllers/reviewController.js";

import { protect } from "../middlewares/auth.js";

const router = express.Router();

router.post("/", protect, createReview);
router.get("/hotel/:hotelId", getHotelReviews);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

export default router;
