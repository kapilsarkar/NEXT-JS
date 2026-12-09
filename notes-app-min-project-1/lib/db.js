import mongoose from "mongoose";

export async function connectDB() {
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    try {
        await mongoose.connect("mongodb://localhost:27017/notes-mini-app");
        console.log("Connected to MongoDB", "💚");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        throw error;
    }
}
