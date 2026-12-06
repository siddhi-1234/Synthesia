import React from "react";
import "../../css/auth/Auth.css";
import { useDispatch, useSelector } from "react-redux";
import { clearError, logout } from "../../redux/slices/authSlice";
import { closeAuthModal, openAuthModal } from "../../redux/slices/uiSlice";
import Modal from "../common/Modal";
import Signup from "./Signup";
import Login from "./Login";

// Display authentication actions and the signup/login modal.
const Auth = () => {
  const dispatch = useDispatch();
  // Read authentication and modal state from Redux.
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { authModalOpen, authMode } = useSelector((state) => state.ui);

  // Clear previous errors and open the requested authentication mode.
  const handleOpenModal = (mode) => {
    dispatch(clearError());
    dispatch(openAuthModal(mode));
  };

  // Close the authentication modal and reset validation errors.
  const handleCloseModal = () => {
    dispatch(closeAuthModal());
    dispatch(clearError());
  };

  return (
    <>
      {/* Show signup/login controls or a logout button based on auth state. */}
      <div className="auth-container">
        {!isAuthenticated ? (
          <>
            <button
              className="auth-btn signup"
              onClick={() => handleOpenModal("signup")}
            >
              Signup
            </button>
            <button
              className="auth-btn login"
              onClick={() => handleOpenModal("login")}
            >
              Login
            </button>
          </>
        ) : (
          <button
            className="auth-btn logout"
            onClick={() => dispatch(logout())}
          >
            Logout
          </button>
        )}
      </div>

      {/* Render the selected authentication form inside a modal. */}
      {authModalOpen && (
        <Modal onClose={handleCloseModal}>
          {authMode === "signup" && <Signup />}
          {(authMode === "login" || authMode === "forgot") && <Login />}
        </Modal>
      )}
    </>
  );
};

export default Auth;
