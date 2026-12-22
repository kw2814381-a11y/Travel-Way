
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        hotel: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hotel",
            required: true
        },

        rating: {
            type: Number,
            required: [true, "Rating is required"],
            min: [1, "Rating must be at least 1"],
            max: [5, "Rating cannot exceed 5"]
        },

        comment: {
            type: String,
            required: [true, "Comment is required"],
            trim: true,
            minlength: [3, "Comment must be at least 3 characters"]
        }
    },
    { timestamps: true }
);

// Prevent a user from reviewing the same hotel more than once
reviewSchema.index(
    { user: 1, hotel: 1 },
    { unique: true }
);

const ReviewModel = mongoose.model("Review", reviewSchema);

export default ReviewModel;
