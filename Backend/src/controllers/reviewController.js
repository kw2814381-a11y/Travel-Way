
import ReviewModel from "../models/reviewModel.js";
import HotelModel from "../models/hotelModel.js";

export const createReview = async (req, res) => {
    try {
        const { hotel, rating, comment } = req.body;

        if (!hotel || rating === undefined || !comment) {
            return res.status(400).json({
                message: "Please provide hotel, rating, and comment"
            });
        }

        const hotelExists = await HotelModel.findById(hotel);

        if (!hotelExists) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        const review = await ReviewModel.create({
            user: req.user._id,
            hotel,
            rating,
            comment
        });

        const populatedReview = await ReviewModel.findById(review._id)
            .populate("user", "name");

        const io = req.app.get("io");

        io.to(hotel.toString()).emit("newReview", populatedReview);

        return res.status(201).json({
            message: "Review created successfully",
            review: populatedReview
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already reviewed this hotel"
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
};

export const getHotelReviews = async (req, res) => {
    try {
        const { hotelId } = req.params;

        const hotelExists = await HotelModel.findById(hotelId);

        if (!hotelExists) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        const reviews = await ReviewModel.find({
            hotel: hotelId
        })
            .populate("user", "name")
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews > 0
            ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
            : 0;

        return res.status(200).json({
            totalReviews,
            averageRating: Number(averageRating.toFixed(1)),
            reviews
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;

        const review = await ReviewModel.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        if (rating !== undefined) {
            review.rating = rating;
        }

        if (comment !== undefined) {
            review.comment = comment;
        }

        await review.save();

        return res.status(200).json({
            message: "Review updated successfully",
            review
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

export const deleteReview = async (req, res) => {
    try {
        const review = await ReviewModel.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        await review.deleteOne();

        return res.status(200).json({
            message: "Review deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
