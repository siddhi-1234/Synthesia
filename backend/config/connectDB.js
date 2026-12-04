import mongoose from "mongoose";
import dotenv from "dotenv";

// Load environment variables from the project-level .env file.
dotenv.config({ path: "../.env" });

// Establish a connection to MongoDB when the application starts.
const connectDB = async () => {
  try {
    // Read the MongoDB connection string from the environment configuration.
    const connection = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected successfully`);
  } catch (error) {
    // Report any connection failure without exposing the full error stack.
    console.log(`Error connecting to MongoDB: ${error.message}`);
  }
};
export default connectDB;