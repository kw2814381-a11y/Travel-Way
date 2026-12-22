
import express from "express";

import {
    createDestination,
    getDestinations,
    suggestDestinations,
    getNearbyDestinations,
    getDestinationById,
    updateDestination,
    deleteDestination
} from "../controllers/destinationController.js";

import { protect, admin } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", getDestinations);
router.get("/suggest", suggestDestinations);
router.get("/nearby", getNearbyDestinations);
router.get("/:id", getDestinationById);

router.post("/", protect, admin, createDestination);
router.put("/:id", protect, admin, updateDestination);
router.delete("/:id", protect, admin, deleteDestination);

export default router;
