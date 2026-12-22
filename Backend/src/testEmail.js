
import "dotenv/config";
import { sendEmail } from "./services/emailService.js";

try {
    await sendEmail(
        process.env.EMAIL_USER,
        "Travel Way Email Test",
        "<h2>Email working successfully!</h2><p>Nodemailer is connected.</p>"
    );

    console.log("Test email sent successfully");
} catch (error) {
    console.log("Email test failed:", error.message);
}
