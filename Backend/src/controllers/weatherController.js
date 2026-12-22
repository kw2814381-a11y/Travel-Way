
import axios from "axios";
import mongoose from "mongoose";
import DestinationModel from "../models/destinationModel.js";

const weatherCache = new Map();
const CACHE_DURATION = 30 * 60 * 1000;

export const getWeather = async (req, res) => {
    try {
        const { destinationId } = req.query;

        if (!destinationId) {
            return res.status(400).json({
                message: "Please provide a destination ID"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(destinationId)) {
            return res.status(400).json({
                message: "Invalid destination ID"
            });
        }

        const destination = await DestinationModel.findById(destinationId);

        if (!destination) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        if (
            !destination.location ||
            !Array.isArray(destination.location.coordinates) ||
            destination.location.coordinates.length !== 2
        ) {
            return res.status(400).json({
                message: "Destination coordinates are missing or invalid"
            });
        }

        const cachedWeather = weatherCache.get(destinationId);

        if (
            cachedWeather &&
            Date.now() - cachedWeather.timestamp < CACHE_DURATION
        ) {
            return res.status(200).json({
                ...cachedWeather.data,
                cached: true
            });
        }

        const [longitude, latitude] = destination.location.coordinates;

        const response = await axios.get(
            "https://api.open-meteo.com/v1/forecast",
            {
                params: {
                    latitude,
                    longitude,
                    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
                    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code",
                    forecast_days: 5,
                    timezone: "auto"
                }
            }
        );

        const current = response.data.current;
        const daily = response.data.daily;

        const forecast = daily.time.map((date, index) => ({
            date,
            maxTemperature: daily.temperature_2m_max[index],
            minTemperature: daily.temperature_2m_min[index],
            precipitation: daily.precipitation_sum[index],
            weatherCode: daily.weather_code[index]
        }));

        const weather = {
            destination: destination.name,
            country: destination.country,
            temperature: current.temperature_2m,
            feelsLike: current.apparent_temperature,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            precipitation: current.precipitation,
            weatherCode: current.weather_code,
            isDay: current.is_day === 1,
            time: current.time,
            forecast
        };

        weatherCache.set(destinationId, {
            data: weather,
            timestamp: Date.now()
        });

        return res.status(200).json({
            ...weather,
            cached: false
        });

    } catch (error) {
        console.log(
            "Weather API Error:",
            error.response?.data || error.message
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid destination ID"
            });
        }

        return res.status(500).json({
            message: "Unable to fetch weather data"
        });
    }
};
