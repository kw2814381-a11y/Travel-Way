
import mongoose from "mongoose";

const exchangeRateSchema = new mongoose.Schema({
    baseCurrency: {
        type: String,
        required: true,
        default: "USD"
    },
    rates: {
        type: Map,
        of: Number,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    fetchedAt: {
        type: Date,
        default: Date.now
    }
});

const ExchangeRateModel = mongoose.model(
    "ExchangeRate",
    exchangeRateSchema
);

export default ExchangeRateModel;
