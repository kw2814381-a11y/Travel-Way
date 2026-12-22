
import mongoose from "mongoose";
import UserModel from "../models/userModel.js";
import HotelModel from "../models/hotelModel.js";
import DestinationModel from "../models/destinationModel.js";

export const addToWishlist = async (req, res) => {
    try {
        const { hotelId } = req.body;

        if (!hotelId || !mongoose.Types.ObjectId.isValid(hotelId)) {
            return res.status(400).json({
                message: "Please provide a valid hotel ID"
            });
        }

        const hotel = await HotelModel.findById(hotelId);

        if (!hotel) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        const user = await UserModel.findByIdAndUpdate(
            req.user._id,
            {
                $addToSet: {
                    savedHotels: hotelId
                }
            },
            { new: true }
        ).populate("savedHotels");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Hotel added to wishlist",
            savedHotels: user.savedHotels
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const getMyWishlist = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id)
            .populate("savedHotels")
            .populate("savedDestinations");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            hotelsCount: user.savedHotels.length,
            destinationsCount: user.savedDestinations.length,
            savedHotels: user.savedHotels,
            savedDestinations: user.savedDestinations
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const removeFromWishlist = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid hotel ID"
            });
        }

        const user = await UserModel.findByIdAndUpdate(
            req.user._id,
            {
                $pull: {
                    savedHotels: id
                }
            },
            { new: true }
        ).populate("savedHotels");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Hotel removed from wishlist",
            savedHotels: user.savedHotels
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const addDestinationToWishlist = async (req, res) => {
    try {
        const { destinationId } = req.body;

        if (
            !destinationId ||
            !mongoose.Types.ObjectId.isValid(destinationId)
        ) {
            return res.status(400).json({
                message: "Please provide a valid destination ID"
            });
        }

        const destination = await DestinationModel.findById(destinationId);

        if (!destination) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        const user = await UserModel.findByIdAndUpdate(
            req.user._id,
            {
                $addToSet: {
                    savedDestinations: destinationId
                }
            },
            { new: true }
        ).populate("savedDestinations");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Destination added to wishlist",
            savedDestinations: user.savedDestinations
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const removeDestinationFromWishlist = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid destination ID"
            });
        }

        const user = await UserModel.findByIdAndUpdate(
            req.user._id,
            {
                $pull: {
                    savedDestinations: id
                }
            },
            { new: true }
        ).populate("savedDestinations");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Destination removed from wishlist",
            savedDestinations: user.savedDestinations
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
