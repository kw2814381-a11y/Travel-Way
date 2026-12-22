
import mongoose from "mongoose";
import ItineraryModel from "../models/itineraryModel.js";
import DestinationModel from "../models/destinationModel.js";
import PDFDocument from "pdfkit";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateItineraryId = (id, res) => {
    if (!isValidId(id)) {
        res.status(400).json({
            message: "Invalid itinerary ID"
        });
        return false;
    }

    return true;
};

export const createItinerary = async (req, res) => {
    try {
        const {
            destination,
            title,
            startDate,
            endDate,
            days
        } = req.body;

        if (!destination || !title || !startDate || !endDate) {
            return res.status(400).json({
                message: "Please provide destination, title, start date, and end date"
            });
        }

        if (!isValidId(destination)) {
            return res.status(400).json({
                message: "Invalid destination ID"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return res.status(400).json({
                message: "Invalid itinerary dates"
            });
        }

        const destinationData = await DestinationModel.findById(destination);

        if (!destinationData) {
            return res.status(404).json({
                message: "Destination not found"
            });
        }

        if (days !== undefined && !Array.isArray(days)) {
            return res.status(400).json({
                message: "Days must be an array"
            });
        }

        const itinerary = await ItineraryModel.create({
            user: req.user._id,
            destination,
            title,
            startDate: start,
            endDate: end,
            days: days || []
        });

        return res.status(201).json({
            message: "Itinerary created successfully",
            itinerary
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid ID"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};

export const getMyItineraries = async (req, res) => {
    try {
        const itineraries = await ItineraryModel.find({
            user: req.user._id
        })
            .populate("destination", "name country")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: itineraries.length,
            itineraries
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const getItineraryById = async (req, res) => {
    try {
        if (!validateItineraryId(req.params.id, res)) {
            return;
        }

        const itinerary = await ItineraryModel.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate("destination", "name country");

        if (!itinerary) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        return res.status(200).json({
            itinerary
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const updateItinerary = async (req, res) => {
    try {
        if (!validateItineraryId(req.params.id, res)) {
            return;
        }

        const itinerary = await ItineraryModel.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!itinerary) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        const allowedFields = [
            "destination",
            "title",
            "startDate",
            "endDate",
            "days"
        ];

        if (
            req.body.destination !== undefined &&
            !isValidId(req.body.destination)
        ) {
            return res.status(400).json({
                message: "Invalid destination ID"
            });
        }

        if (req.body.destination !== undefined) {
            const destinationData = await DestinationModel.findById(
                req.body.destination
            );

            if (!destinationData) {
                return res.status(404).json({
                    message: "Destination not found"
                });
            }
        }

        if (req.body.days !== undefined && !Array.isArray(req.body.days)) {
            return res.status(400).json({
                message: "Days must be an array"
            });
        }

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                itinerary[field] = req.body[field];
            }
        });

        await itinerary.save();

        return res.status(200).json({
            message: "Itinerary updated successfully",
            itinerary
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid ID"
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
};

export const addActivity = async (req, res) => {
    try {
        if (!validateItineraryId(req.params.id, res)) {
            return;
        }

        const { date, time, title, notes } = req.body;

        if (!date || !time || !title) {
            return res.status(400).json({
                message: "Please provide date, time, and title"
            });
        }

        const activityDate = new Date(date);

        if (Number.isNaN(activityDate.getTime())) {
            return res.status(400).json({
                message: "Invalid activity date"
            });
        }

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
            return res.status(400).json({
                message: "Time must use HH:mm format"
            });
        }

        const itinerary = await ItineraryModel.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!itinerary) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        const dateOnly = activityDate.toISOString().slice(0, 10);
        const startDateOnly = itinerary.startDate.toISOString().slice(0, 10);
        const endDateOnly = itinerary.endDate.toISOString().slice(0, 10);

        if (dateOnly < startDateOnly || dateOnly > endDateOnly) {
            return res.status(400).json({
                message: "Activity date must be within the itinerary dates"
            });
        }

        const activity = {
            time,
            title,
            notes: notes || ""
        };

        const dayStart = new Date(`${dateOnly}T00:00:00.000Z`);
        const dayEnd = new Date(`${dateOnly}T23:59:59.999Z`);

        const updatedItinerary = await ItineraryModel.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id,
                "days.date": {
                    $gte: dayStart,
                    $lte: dayEnd
                }
            },
            {
                $push: {
                    "days.$.activities": {
                        $each: [activity],
                        $sort: { time: 1 }
                    }
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (updatedItinerary) {
            return res.status(200).json({
                message: "Activity added successfully",
                itinerary: updatedItinerary
            });
        }

        const itineraryWithNewDay = await ItineraryModel.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $push: {
                    days: {
                        $each: [{
                            date: dayStart,
                            activities: [activity]
                        }],
                        $sort: { date: 1 }
                    }
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            message: "Activity added successfully",
            itinerary: itineraryWithNewDay
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid ID"
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
};

export const deleteItinerary = async (req, res) => {
    try {
        if (!validateItineraryId(req.params.id, res)) {
            return;
        }

        const itinerary = await ItineraryModel.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!itinerary) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        return res.status(200).json({
            message: "Itinerary deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const downloadItineraryPDF = async (req, res) => {
    try {
        if (!validateItineraryId(req.params.id, res)) {
            return;
        }

        const itinerary = await ItineraryModel.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate("destination", "name country");

        if (!itinerary) {
            return res.status(404).json({
                message: "Itinerary not found"
            });
        }

        const doc = new PDFDocument({ margin: 50 });

        const fileName = `itinerary-${itinerary._id}.pdf`;

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${fileName}"`
        );

        doc.pipe(res);

        doc.fontSize(22).text("Travel Itinerary", {
            align: "center"
        });

        doc.moveDown();

        doc.fontSize(16).text(itinerary.title);
        doc.moveDown();

        doc.fontSize(12);
        doc.text(`Destination: ${itinerary.destination.name}, ${itinerary.destination.country}`);
        doc.text(`Start Date: ${itinerary.startDate.toDateString()}`);
        doc.text(`End Date: ${itinerary.endDate.toDateString()}`);

        doc.moveDown();
        doc.fontSize(16).text("Daily Activities");
        doc.moveDown();

        if (!itinerary.days || itinerary.days.length === 0) {
            doc.fontSize(12).text("No activities added.");
        } else {
            itinerary.days.forEach((day) => {
                doc.fontSize(15).text(
                    `Date: ${new Date(day.date).toDateString()}`
                );

                if (!day.activities || day.activities.length === 0) {
                    doc.fontSize(11).text("No activities for this day.");
                } else {
                    day.activities.forEach((activity) => {
                        doc.fontSize(13).text(
                            `${activity.time} - ${activity.title}`
                        );

                        if (activity.notes) {
                            doc.fontSize(11).text(
                                `Notes: ${activity.notes}`
                            );
                        }

                        doc.moveDown(0.5);
                    });
                }

                doc.moveDown();
            });
        }

        doc.end();

    } catch (error) {
        if (error.name === "CastError") {
            if (!res.headersSent) {
                return res.status(400).json({
                    message: "Invalid itinerary ID"
                });
            }
        }

        if (!res.headersSent) {
            return res.status(500).json({
                message: error.message
            });
        }

        res.destroy(error);
    }
};
