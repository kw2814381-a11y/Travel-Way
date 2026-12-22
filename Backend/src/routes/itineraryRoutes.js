
import express from "express";

import {
    createItinerary,
    getMyItineraries,
    getItineraryById,
    updateItinerary,
    addActivity,
    deleteItinerary,
    downloadItineraryPDF
} from "../controllers/itineraryController.js";

import { protect } from "../middlewares/auth.js";

const router = express.Router();

router.use(protect);

router.post("/", createItinerary);

router.get("/", getMyItineraries);

router.post("/:id/activities", addActivity);

router.get("/:id/pdf", downloadItineraryPDF);

router.get("/:id", getItineraryById);

router.put("/:id", updateItinerary);

router.delete("/:id", deleteItinerary);

export default router;
