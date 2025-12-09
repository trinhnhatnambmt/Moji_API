import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.log("Error when connecting DB", error);
        process.exit(1);
    }
};
