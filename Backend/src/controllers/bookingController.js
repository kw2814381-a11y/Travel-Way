
import BookingModel from "../models/bookingModel.js";
import HotelModel from "../models/hotelModel.js";

export const createBooking = async (req, res) => {
    try {
        const { hotel, checkIn, checkOut, guests } = req.body;

        if (!hotel || !checkIn || !checkOut || !guests) {
            return res.status(400).json({
                message: "Please provide hotel, check-in, check-out, and guests"
            });
        }

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            endDate <= startDate ||
            startDate < today
        ) {
            return res.status(400).json({
                message: "Invalid booking dates. Check-in cannot be in the past."
            });
        }

        const numberOfGuests = Number(guests);

        if (!Number.isInteger(numberOfGuests) || numberOfGuests < 1) {
            return res.status(400).json({
                message: "At least 1 guest is required"
            });
        }

        const hotelData = await HotelModel.findById(hotel);

        if (!hotelData) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        const existingBooking = await BookingModel.findOne({
            hotel,
            status: { $in: ["pending", "confirmed"] },
            checkIn: { $lt: endDate },
            checkOut: { $gt: startDate }
        });

        if (existingBooking) {
            return res.status(409).json({
                message: "Hotel is already booked for these dates"
            });
        }

        const millisecondsPerDay = 1000 * 60 * 60 * 24;
        //math.ceil aashan naaml round 
        const nights = Math.ceil(
            (endDate - startDate) / millisecondsPerDay
        );

        const totalPrice = nights * hotelData.pricePerNight;

        const booking = await BookingModel.create({
            user: req.user._id,
            hotel,
            checkIn: startDate,
            checkOut: endDate,
            guests: numberOfGuests,
            totalPrice
        });

        return res.status(201).json({
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        console.error("Create booking error:", error.message);

        return res.status(500).json({
            message: "Server error while creating booking"
        });
    }
};

export const getMyBookings = async (req, res) => {
    try {
        const bookings = await BookingModel.find({
            user: req.user._id
        })
            .populate("hotel", "name address pricePerNight")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const getAllBookings = async (req, res) => {
    try {
        const bookings = await BookingModel.find()
            .populate("user", "name email")
            .populate("hotel", "name address pricePerNight")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const cancelBooking = async (req, res) => {
    try {
        const booking = await BookingModel.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        if (
            booking.user.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to cancel this booking"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                message: "Booking is already cancelled"
            });
        }

        booking.status = "cancelled";

        await booking.save();

        return res.status(200).json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const getDashboardStats = async (req, res) => {
    try {
        const monthlyStats = await BookingModel.aggregate([
            {
                $match: {
                    checkIn: { $exists: true, $ne: null },
                    status: { $ne: "cancelled" }
                }
            },
            {
                $group: {
                    _id: { $month: "$checkIn" },
                    totalBookings: { $sum: 1 },
                    totalRevenue: { $sum: "$totalPrice" }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        const allMonths = Array.from({ length: 12 }, (_, index) => {
            const monthNumber = index + 1;

            const existingMonth = monthlyStats.find(
                (item) => item._id === monthNumber
            );

            return existingMonth || {
                _id: monthNumber,
                totalBookings: 0,
                totalRevenue: 0
            };
        });

        const totalBookings = await BookingModel.countDocuments();

        const activeBookings = await BookingModel.countDocuments({
            status: { $in: ["pending", "confirmed"] }
        });

        const totalRevenueResult = await BookingModel.aggregate([
            {
                $match: {
                    status: { $ne: "cancelled" }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalPrice" }
                }
            }
        ]);

        const totalRevenue =
            totalRevenueResult.length > 0
                ? totalRevenueResult[0].totalRevenue
                : 0;

        return res.status(200).json({
            totalBookings,
            activeBookings,
            totalRevenue,
            monthlyStats: allMonths
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
