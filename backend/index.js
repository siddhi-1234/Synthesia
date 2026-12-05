import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/connectDB.js";
import router from "./routes/authRoutes.js";
import songRouter from "./routes/songRoutes.js";

dotenv.config();
const PORT = 8080;

const app = express();

// Parse incoming JSON request bodies.
app.use(express.json());

// Establish the MongoDB database connection.
connectDB();

// Allow browser requests from the supported local and deployed frontend origins.
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

// Enable CORS while allowing credentials such as cookies or authorization headers.
app.use(cors({ origin: allowedOrigins, credentials: true }));

// Mount song and authentication API routes.
app.use("/api/songs", songRouter);
app.use("/api/auth", router);

// Start listening on all network interfaces.
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
