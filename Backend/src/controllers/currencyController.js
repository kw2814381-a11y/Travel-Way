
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

export const convertCurrency = async (req, res) => {
    try {
        const { amount, from, to } = req.query;

        const numericAmount = Number(amount);

        if (
            amount === undefined ||
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0 ||
            !from ||
            !to
        ) {
            return res.status(400).json({
                message: "Please provide a valid amount, source currency, and target currency"
            });
        }

        const fromCurrency = from.toUpperCase();
        const toCurrency = to.toUpperCase();

        const currencyData = await ExchangeRateModel.findOne({
            baseCurrency: "USD"
        });

        if (!currencyData) {
            return res.status(503).json({
                message: "Exchange rates are not available. Please try again later."
            });
        }

        const rates = Object.fromEntries(currencyData.rates);

        if (
            !Object.hasOwn(rates, fromCurrency) ||
            !Object.hasOwn(rates, toCurrency)
        ) {
            return res.status(400).json({
                message: "Unsupported currency"
            });
        }

        const convertedAmount =
            (numericAmount / rates[fromCurrency]) * rates[toCurrency];

        return res.status(200).json({
            amount: numericAmount,
            from: fromCurrency,
            to: toCurrency,
            convertedAmount: Number(convertedAmount.toFixed(2)),
            rate: rates[toCurrency] / rates[fromCurrency],
            date: currencyData.date,
            stale: Date.now() - currencyData.fetchedAt.getTime() >= 24 * 60 * 60 * 1000
        });

    } catch (error) {
        console.log("Currency Conversion Error:", error.message);

        return res.status(500).json({
            message: "Unable to convert currency"
        });
    }
};
