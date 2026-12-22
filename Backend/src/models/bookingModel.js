
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User is required"]
        },

        hotel: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hotel",
            required: [true, "Hotel is required"]
        },

        checkIn: {
            type: Date,
            required: [true, "Check-in date is required"]
        },

        checkOut: {
            type: Date,
            required: [true, "Check-out date is required"],
            validate: {
                validator: function (value) {
                    return value > this.checkIn;
                },
                message: "Check-out must be after check-in"
            }
        },

        guests: {
            type: Number,
            required: [true, "Number of guests is required"],
            min: [1, "At least 1 guest is required"]
        },

        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: 0
        },

        status: {
            type: String,
            enum: ["pending", "confirmed", "cancelled"],
            default: "pending"
        },

        reminderSent: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

bookingSchema.index({
    hotel: 1,
    checkIn: 1,
    checkOut: 1
});

const BookingModel = mongoose.model("Booking", bookingSchema);

export default BookingModel;
