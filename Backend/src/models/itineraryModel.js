
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
    time: {
        type: String,
        required: true,
        trim: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    notes: {
        type: String,
        trim: true
    }
});

const daySchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true
    },
    activities: {
        type: [activitySchema],
        default: []
    }
});

const itinerarySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User is required"]
        },

        destination: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Destination",
            required: [true, "Destination is required"]
        },

        title: {
            type: String,
            required: [true, "Itinerary title is required"],
            trim: true
        },

        startDate: {
            type: Date,
            required: [true, "Start date is required"]
        },

        endDate: {
            type: Date,
            required: [true, "End date is required"],
            validate: {
                validator: function (value) {
                    return value >= this.startDate;
                },
                message: "End date must be after or equal to start date"
            }
        },

        days: {
            type: [daySchema],
            default: []
        }
    },
    { timestamps: true }
);

const ItineraryModel = mongoose.model(
    "Itinerary",
    itinerarySchema
);

export default ItineraryModel;
