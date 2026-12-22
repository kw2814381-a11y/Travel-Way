import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DB_URI);
        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.log("Database Connection Error:", error);
    }
};
console.log("Mongoo DB Connectedd")

export default connectDB;