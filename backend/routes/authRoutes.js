import express from "express";
import {
  login,
  signup,
  getMe,
  forgotPassword,
  resetPassword,
  editProfile,
} from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route for registering a new account.
router.post("/signup", signup);
// Public route for authenticating an existing account.
router.post("/login", login);
// Protected route for retrieving the currently signed-in user.
router.get("/me", protect, getMe);
// Public route for starting the password reset process.
router.post("/forgot-password", forgotPassword);
// Public route for resetting a password using a recovery token.
router.post("/reset-password/:token", resetPassword);
// Protected route for updating the signed-in user's profile.
router.patch("/profile", protect, editProfile);

export default router;
