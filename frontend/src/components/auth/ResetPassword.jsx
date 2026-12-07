import React, { useState } from "react";
import Input from "../common/Input";
import axios from "axios";
import "../../css/auth/ResetPassword.css";
import { useParams, useNavigate } from "react-router-dom";

// Allow a user to set a new password using a reset-token URL.
const ResetPassword = () => {
  // Read the reset token from the route and prepare navigation after success.
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Validate and submit the new password with the reset token.
  const handleReset = async () => {
    if (!password || password.length < 6) {
      setStatus("error");
      setMessage("Password must be at least 6 characters long");
      return;
    }
    try {
      // Display progress while sending the reset request.
      setLoading(true);
      setStatus("info");
      setMessage("Resetting password...");
      await axios.post(
        `${import.meta.env.VITE_BASE_URL}/api/auth/reset-password/${token}`,
        { password },
      );
      setStatus("success");
      setMessage(
        "Password has been reset successfully. You can now log in with your new password.",
      );
      // Return the user to the home page after showing the success message.
      setTimeout(() => navigate("/"), 2000);
    } catch (error) {
      setStatus("error");
      setMessage(
        error?.response?.data?.message ||
          "Failed to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Render the password field and status feedback.
  return (
    <div className="reset-wrapper">
      <h3 className="reset-title">Reset Password</h3>
      <p className="reset-subtitle">Enter your new password</p>
      <div className="reset-form">
        <Input
          label="New Password"
          type="password"
          placeholder="Enter your new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {status === "error" && <div className="reset-error">{message}</div>}
        {status === "success" && <div className="reset-success">{message}</div>}

        <button
          className="reset-submit-btn"
          onClick={handleReset}
          disabled={loading}
        >
          <span>{loading ? "Resetting..." : "Reset Password"}</span>
        </button>
      </div>
    </div>
  );
};

export default ResetPassword;
