
import express from "express";

import {
    uploadPassport,
    getMyPassports,
    downloadPassport,
    deletePassport
} from "../controllers/passportController.js";

import { protect } from "../middlewares/auth.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/upload", upload.single("file"), uploadPassport);

router.get("/", getMyPassports);

router.get("/:id/download", downloadPassport);

router.delete("/:id", deletePassport);

export default router;
