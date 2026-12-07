import React, { useState } from "react";
import Input from "../common/Input";
import { useDispatch, useSelector } from "react-redux";
import {
  clearError,
  setError,
  setLoading,
  setUser,
} from "../../redux/slices/authSlice";
import validator from "validator";
import axios from "axios";
import { closeAuthModal, switchAuthMode } from "../../redux/slices/uiSlice";
import "../../css/auth/Login.css";

const Login = () => {
  // Track credentials for the login form.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Track forgot-password email and request status.
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMessage, setForgotMessage] = useState("");

  // Read loading/error state and the selected authentication mode.
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const { authMode } = useSelector((state) => state.ui);
  const isForgot = authMode === "forgot";

  // Validate credentials, authenticate the user, and close the modal.
  const handleLogin = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!validator.isEmail(email)) {
      dispatch(setError("Please enter valid email address"));
      return;
    }
    if (!password) {
      dispatch(setError("Enter your password"));
      return;
    }
    dispatch(setLoading(true));

    try {
      // Send credentials to the authentication API.
      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/api/auth/login`,
        {
          email,
          password,
        },
      );
      const data = res.data || {};
      dispatch(setUser({ user: data.user, token: data.token }));

      // Persist the token and close the authentication modal.
      localStorage.setItem("token", data.token);
      dispatch(closeAuthModal());
      console.log("Login successful");
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message || error?.response?.data?.error;
      dispatch(setError(serverMessage || "Login failed"));
    }
  };

  // Request a password reset link for the entered email address.
  const handleforgotPassword = async () => {
    if (!forgotEmail) {
      setForgotMessage("Please enter your email");
      return;
    }

    try {
      setForgotMessage("Sending reset link...");
      await axios.post(
        `${import.meta.env.VITE_BASE_URL}/api/auth/forgot-password`,
        {
          email: forgotEmail,
        },
      );
      setForgotMessage("Reset link sent to your email");
    } catch (error) {
      setForgotMessage(
        error?.response?.data?.message || "Failed to send reset link",
      );
    }
  };

  return (
    <div className="login-wrapper">
      <h3 className="login-title">Welcome Back</h3>
      <p className="login-subtitle">Please enter your details to login</p>
      <form className="login-form" onSubmit={handleLogin}>
        <>
          {/* Show credential fields only in login mode. */}
          {!isForgot && (
            <>
              <Input
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                label={"Email Address"}
                placeholder={"abc@email.com"}
                type="email"
              />
              <Input
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
                label="Password"
                placeholder={"Min 8 characters"}
                type="password"
              />
            </>
          )}

          {/* Switch between login links and the forgot-password form. */}
          <div className="forgit-wrapper">
            {!isForgot ? (
              <>
                <span
                  className="forgot-link"
                  onClick={() => {
                    dispatch(clearError());
                    dispatch(switchAuthMode("forgot"));
                  }}
                >
                  Forgot Password
                </span>

                <span
                  className="forgot-link"
                  onClick={() => {
                    dispatch(clearError());
                    dispatch(switchAuthMode("signup"));
                  }}
                >
                  Don't have an account? Sign Up
                </span>
              </>
            ) : (
              <div className="forgot-box">
                <Input
                  label="Email"
                  type="email"
                  placeholder="Enter registered email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                />

                {forgotMessage && <p className="forgot-msg">{forgotMessage}</p>}
                <button
                  type="button"
                  className="forgot-btn"
                  onClick={handleforgotPassword}
                >
                  Send Reset Link
                </button>
              </div>
            )}
          </div>
          {error && <div className="login-error">{error}</div>}

          {/* Hide the login submit button while requesting a reset link. */}
          {!isForgot && (
            <button
              type="submit"
              className="login-submit-btn"
              disabled={isLoading}
            >
              <span>{isLoading ? "Logging in..." : "Login"}</span>
            </button>
          )}
        </>
      </form>
    </div>
  );
};

export default Login;
