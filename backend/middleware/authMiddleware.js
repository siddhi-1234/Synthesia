import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Protect routes by requiring a valid Bearer JWT.
export const protect = async (req, res, next) => {
  // Read the Authorization header from the incoming request.
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
  // Extract the token from the "Bearer <token>" value.
  const token = authHeader.split(" ")[1];
  try {
    // Verify the token signature and decode its payload.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);
    // Find the authenticated user without returning the password field.
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ message: "Not authorized, user not found" });
    }
    // Attach the user to the request for use by protected controllers.
    req.user = user;
    next();
  } catch (error) {
    // Handle missing, expired, or malformed JWTs.
    console.error(error.message);
    return res.status(401).json({ message: "Expired token or invalid token" });
  }
};

// Export the middleware for route usage.
export default protect;
