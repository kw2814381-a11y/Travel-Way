
import mongoose from "mongoose";

const passportSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: [true, "Document title is required"],
            trim: true
        },

        type: {
            type: String,
            enum: [
                "passport",
                "visa",
                "flight_ticket",
                "hotel_booking",
                "insurance",
                "other"
            ],
            required: [true, "Document type is required"]
        },

        fileName: {
            type: String,
            required: true
        },

        originalName: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        }
    },
    { timestamps: true }
);

const PassportModel =
    mongoose.models.Passport ||
    mongoose.model("Passport", passportSchema);

export default PassportModel;
