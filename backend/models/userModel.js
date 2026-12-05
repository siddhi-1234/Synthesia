import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Define the fields and validation rules for user records.
const userSchema = new mongoose.Schema({
  // Display name required for every account.
  name: {
    type: String,
    required: [true, "This is required"],
  },
  // Unique, normalized email address used for authentication.
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
  },
  // Password must contain at least six characters.
  password: {
    type: String,
    required: [true, "Password is required"],
    minLength: 6,
  },
  // Optional profile image URL.
  avatar: {
    type: String,
    default: "",
  },
  // Fields used for the password reset flow.
  resetPasswordToken: String,
  resetPasswordExpire: Date,

  // Songs saved as favourites by the user.
  favourites: [
    {
      id: { type: String, required: true },
      name: String,
      artist_name: String,
      image: String,
      duration: String,
      audio: String,
    },
  ],
});

// Hash the password before saving it when it is new or has changed.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare a submitted password with the user's stored password hash.
userSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model.
const User = mongoose.model("User", userSchema);
export default User;
