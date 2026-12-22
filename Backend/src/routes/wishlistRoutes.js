
import express from "express";

import {
    addToWishlist,
    getMyWishlist,
    removeFromWishlist,
    addDestinationToWishlist,
    removeDestinationFromWishlist
} from "../controllers/wishlistController.js";

import { protect } from "../middlewares/auth.js";

const router = express.Router();

router.use(protect);

router.post("/", addToWishlist);
router.get("/", getMyWishlist);
router.delete("/:id", removeFromWishlist);

router.post("/destinations", addDestinationToWishlist);
router.delete("/destinations/:id", removeDestinationFromWishlist);

export default router;
