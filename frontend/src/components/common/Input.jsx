import React, { useState } from "react";
import "../../css/auth/Input.css";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

// Render a reusable labeled input with optional password visibility controls.
const Input = ({ value, onChange, label, placeholder, type }) => {
  // Track whether password text should be displayed.
  const [showPassword, setShowPassword] = useState(false);
  // Toggle between hidden and visible password text.
  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="input-wrapper">
      <label>{label}</label>
      <div className="input-container">
        {/* Use a text input for visible passwords and password input for hidden text. */}
        <input
          type={
            type === "password" ? (showPassword ? "text" : "password") : type
          }
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e)}
          className="input-field"
        />
        {/* Show an eye control only for password fields. */}
        {type === "password" && (
          <>
            <button type="button" className="input-eye-btn">
              {showPassword ? (
                <FaRegEye size={22} onClick={() => togglePassword()} />
              ) : (
                <FaRegEyeSlash size={32} onClick={() => togglePassword()} />
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Input;
