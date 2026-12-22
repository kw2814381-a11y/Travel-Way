
import axios from "axios";
import ExchangeRateModel from "../models/exchangeRateModel.js";

export const getCurrencyRates = async (req, res) => {
    try {
        const cachedRates = await ExchangeRateModel.findOne({
            baseCurrency: "USD"
        });

        const cacheIsValid =
            cachedRates &&
            Date.now() - cachedRates.fetchedAt.getTime() <
            24 * 60 * 60 * 1000;

        if (cacheIsValid) {
            return res.status(200).json({
                base: cachedRates.baseCurrency,
                rates: Object.fromEntries(cachedRates.rates),
                date: cachedRates.date,
                fetchedAt: cachedRates.fetchedAt,
                stale: false
            });
        }

        try {
            const response = await axios.get(
                "https://api.frankfurter.dev/v2/rates?base=USD"
            );

            const rates = {
                USD: 1
            };

            response.data.forEach((item) => {
                rates[item.quote] = item.rate;
            });

            const fetchedAt = new Date();

            const savedRates = await ExchangeRateModel.findOneAndUpdate(
                { baseCurrency: "USD" },
                {
                    baseCurrency: "USD",
                    rates,
                    date: response.data[0]?.date || fetchedAt.toISOString().slice(0, 10),
                    fetchedAt
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );

            return res.status(200).json({
                base: savedRates.baseCurrency,
                rates: Object.fromEntries(savedRates.rates),
                date: savedRates.date,
                fetchedAt: savedRates.fetchedAt,
                stale: false
            });
        } catch (apiError) {
            if (cachedRates) {
                return res.status(200).json({
                    base: cachedRates.baseCurrency,
                    rates: Object.fromEntries(cachedRates.rates),
                    date: cachedRates.date,
                    fetchedAt: cachedRates.fetchedAt,
                    stale: true
                });
            }

            throw apiError;
        }
    } catch (error) {
        console.log(
            "Currency Rates Error:",
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: "Unable to retrieve currency rates"
        });
    }
};
