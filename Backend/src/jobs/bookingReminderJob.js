
import cron from "node-cron";
import BookingModel from "../models/bookingModel.js";
import { sendEmail } from "../services/emailService.js";

const startBookingReminderJob = () => {
    cron.schedule(
        "0 9 * * *",
        async () => {
            try {
                const today = new Intl.DateTimeFormat("en-CA", {
                    timeZone: "Africa/Cairo",
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit"
                }).format(new Date());

                const tomorrowStart = new Date(`${today}T00:00:00.000Z`);
                tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

                const tomorrowEnd = new Date(tomorrowStart);
                tomorrowEnd.setUTCDate(tomorrowEnd.getUTCDate() + 1);

                const bookings = await BookingModel.find({
                    checkIn: {
                        $gte: tomorrowStart,
                        $lt: tomorrowEnd
                    },
                    status: { $in: ["pending", "confirmed"] },
                    reminderSent: false
                })
                    .populate("user", "name email")
                    .populate("hotel", "name");

                console.log("Eligible bookings found:", bookings.length);

                for (const booking of bookings) {
                    try {
                        if (!booking.user?.email) {
                            console.log("User email not found:", booking._id);
                            continue;
                        }

                        await sendEmail(
                            booking.user.email,
                            "Travel Way - Upcoming Hotel Booking",
                            `
                                <h2>Hello ${booking.user.name},</h2>
                                <p>This is a reminder that your hotel check-in is tomorrow.</p>
                                <p><strong>Hotel:</strong> ${booking.hotel?.name || "Your booked hotel"}</p>
                                <p><strong>Check-in:</strong> ${booking.checkIn.toDateString()}</p>
                                <p>Thank you for choosing Travel Way.</p>
                            `
                        );

                        booking.reminderSent = true;
                        await booking.save();

                        console.log("Reminder email sent:", booking._id);

                    } catch (error) {
                        console.log(
                            "Reminder email error:",
                            booking._id,
                            error.message
                        );
                    }
                }

                console.log("Booking reminder job completed");

            } catch (error) {
                console.log("Booking reminder job error:", error.message);
            }
        },
        {
            timezone: "Africa/Cairo"
        }
    );
};

export default startBookingReminderJob;
