
import DestinationModel from "../models/destinationModel.js";

// admin ycreate destination gdeeda
export const createDestination = async (req, res) => {
    try {
        const destination = await DestinationModel.create(req.body);

        res.status(201).json({
            message: "Destination created successfully",
            destination
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// all destination
export const getDestinations = async (req, res) => {
    try {
        const destinations = await DestinationModel.find();

        res.status(200).json({
            count: destinations.length,
            destinations
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Autocomplete
export const suggestDestinations = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || typeof q !== "string" || !q.trim()) {
            return res.status(400).json({
                message: "Please enter a search query"
            });
        }

        // Escape special regex characters
        const searchQuery = q.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const destinations = await DestinationModel.find({
            name: {
                $regex: "^" + searchQuery,
                $options: "i"
            }
        })
            .limit(5)
            .select("name country -_id");

        res.status(200).json({
            count: destinations.length,
            destinations
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ntlaa destination 5 km
export const getNearbyDestinations = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;

        if (
            latitude === undefined ||
            longitude === undefined ||
            latitude.trim() === "" ||
            longitude.trim() === ""
        ) {
            return res.status(400).json({
                message: "Please provide latitude and longitude"
            });
        }

        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        const destinations = await DestinationModel.find({
            location: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [lng, lat]
                    },
                    $maxDistance: 5000
                }
            }
        });

        res.status(200).json({
            count: destinations.length,
            destinations
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const getDestinationById = async (req, res) => {
    try {
        const destination = await DestinationModel.findById(req.params.id);

        if (!destination) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        res.status(200).json({
            destination
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid destination ID"
        });
    }
};

//eladmin byaaml update ldestination
export const updateDestination = async (req, res) => {
    try {
        const destination = await DestinationModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!destination) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        res.status(200).json({
            message: "Destination updated successfully",
            destination
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// DELETE DESTINATION (Admin)
export const deleteDestination = async (req, res) => {
    try {
        const destination = await DestinationModel.findByIdAndDelete(
            req.params.id
        );

        if (!destination) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        res.status(200).json({
            message: "Destination deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid destination ID"
        });
    }
};
