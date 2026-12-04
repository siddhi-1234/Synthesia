import User from "../models/userModel.js";
import imageKit from "../config/imagekit.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";

// Load environment variables used for JWT configuration and password reset URLs.
dotenv.config();

// Create a signed JWT for an authenticated user.
const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Register a new user account.
const signup = async (req, res) => {
  try {
    const { name, email, password, avatar } = req.body;
    // Validate that all required registration fields are provided.
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    // Prevent duplicate accounts with the same email address.
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Upload an optional avatar and store its public URL.
    let avatarUrl = "";
    if (avatar) {
      const uploadResponse = await imageKit.upload({
        file: avatar,
        fileName: `avatar_${Date.now()}.jpg`,
        folder: "/mern-music-player",
      });
      avatarUrl = uploadResponse.url;
    }
    // Create the user; password hashing is handled by the user model.
    const user = await User.create({
      name,
      email,
      password,
      avatar: avatarUrl,
    });

    // Issue a token immediately after successful registration.
    const token = createToken(user._id);

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        favourites: user.favourites || [],
      },
      token,
    });
  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Authenticate an existing user and return a JWT.
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Require both login credentials.
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    // Look up the user by email.
    const user = await User.findOne({
      email: email,
    });
    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }
    // Compare the submitted password with the stored password hash.
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate a token for the authenticated session.
    const token = createToken(user._id);

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        favourites: user.favourites || [],
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login Error" });
  }
};

// Return the currently authenticated user.
// This is a protected controller that relies on the authentication middleware.
const getMe = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not authorized" });
  res.status(200).json(req.user);
};

// Start the password recovery process.
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    // Only registered users can request a password reset.
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate a random reset token and store only its hashed version.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash the token before saving it to the database.
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    // The reset token expires after 10 minutes.
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; //10 minutes

    await user.save();

    // Build the frontend URL containing the raw token.
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    console.log("RESET LINK (Copy this):", resetUrl);

    /*
    //send email
    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      html: `<h3>Password Reset</h3>
      <p>Please click on the link below to reset your password:</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>This link will expire in 10 minutes.</p>
      `,
    });
    */
    res.status(200).json({ message: "Email sent successfully" });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

// Complete the password reset using a valid recovery token.
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Enforce the minimum password length.
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    // Hash the submitted token so it can be matched against the stored value.
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    // Find a user whose reset token is valid and has not expired.
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    // Update the password and clear reset fields after a successful reset.
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
  }
};

// Update profile information for the authenticated user.
const editProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Not authorized" });
    }
    const { name, email, avatar, currentPassword, newPassword } = req.body;
    const user = await User.findById(userId);
    // Update name and email only when provided.
    if (name) user.name = name;
    if (email) user.email = email;
    // Verify the current password before changing it.
    if (currentPassword || newPassword) {
      if (!currentPassword || !newPassword) {
        return res
          .status(400)
          .json({ message: "Both current and new passwords are required" });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: "Current password is incorrect" });
      }
      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "New password must be at least 6 characters long" });
      }
      user.password = newPassword;
    }
    // Upload and replace the avatar when a new image is provided.
    if (avatar) {
      const uploadResponse = await imageKit.upload({
        file: avatar,
        fileName: `avatar_${userId}_${Date.now()}.jpg`,
        folder: "/mern-music-player",
      });
      user.avatar = uploadResponse.url;
    }
    await user.save();
    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        favourites: user.favourites || [],
      },
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Edit Profile Error:", error);
  }
};

export { signup, login, getMe, forgotPassword, resetPassword, editProfile };
