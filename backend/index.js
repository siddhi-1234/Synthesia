import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/connectDB.js";
import router from "./routes/authRoutes.js";
import songRouter from "./routes/songRoutes.js";

dotenv.config(".env");
const PORT = 8080;
const app = express();

app.use(express.json());

connectDB();

app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use("/api/songs", songRouter);
app.use("/api/auth", router);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
