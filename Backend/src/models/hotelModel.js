
import mongoose from "mongoose";

const hotelSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Hotel name is required"],
            trim: true
        },

        description: {
            type: String,
            required: [true, "Hotel description is required"],
            trim: true
        },

        address: {
            type: String,
            required: [true, "Hotel address is required"],
            trim: true
        },

        pricePerNight: {
            type: Number,
            required: [true, "Price per night is required"],
            min: 0
        },

        images: {
            type: [String],
            default: []
        },

        destination: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Destination",
            required: [true, "Destination is required"]
        }
    },
    { timestamps: true }
);

const HotelModel = mongoose.model("Hotel", hotelSchema);

export default HotelModel;
