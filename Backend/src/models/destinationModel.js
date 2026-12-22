
import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Destination name is required"],
            trim: true
        },

        country: {
            type: String,
            required: [true, "Country is required"],
            trim: true
        },

        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true
        },

        images: {
            type: [String],
            default: []
        },

        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },

            coordinates: {
                type: [Number],
                required: true,
                validate: {
                    validator: function (coordinates) {
                        return (
                            coordinates.length === 2 &&
                            coordinates[0] >= -180 &&
                            coordinates[0] <= 180 &&
                            coordinates[1] >= -90 &&
                            coordinates[1] <= 90
                        );
                    },
                    message: "Invalid longitude or latitude"
                }
            }
        }
    },
    { timestamps: true }
);

destinationSchema.index({ location: "2dsphere" });

const DestinationModel =
    mongoose.models.Destination ||
    mongoose.model("Destination", destinationSchema);

export default DestinationModel;
