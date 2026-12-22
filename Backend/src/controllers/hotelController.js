
import HotelModel from "../models/hotelModel.js";
import DestinationModel from "../models/destinationModel.js";

// CREATE HOTEL (Admin)
export const createHotel = async (req, res) => {
    try {
        const {
            name,
            description,
            address,
            pricePerNight,
            images,
            destination
        } = req.body;

        // Check if destination exists
        const destinationExists = await DestinationModel.findById(destination);

        if (!destinationExists) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        const hotel = await HotelModel.create({
            name,
            description,
            address,
            pricePerNight,
            images,
            destination
        });

        res.status(201).json({
            message: "Hotel created successfully",
            hotel
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// GET ALL HOTELS
export const getHotels = async (req, res) => {
    try {
        const hotels = await HotelModel.find()
            .populate("destination", "name country");

        res.status(200).json({
            count: hotels.length,
            hotels
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET HOTELS BY DESTINATION
export const getHotelsByDestination = async (req, res) => {
    try {
        const { id } = req.params;

        const destinationExists = await DestinationModel.findById(id);

        if (!destinationExists) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        const hotels = await HotelModel.find({
            destination: id
        }).populate("destination", "name country");

        res.status(200).json({
            count: hotels.length,
            destination: destinationExists.name,
            hotels
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid destination ID"
        });
    }
};
