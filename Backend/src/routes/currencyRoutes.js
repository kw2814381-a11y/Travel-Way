
import express from "express";
import {
    getCurrencyRates,
    convertCurrency
} from "../controllers/currencyController.js";

const router = express.Router();

router.get("/rates", getCurrencyRates);
router.get("/convert", convertCurrency);

export default router;
