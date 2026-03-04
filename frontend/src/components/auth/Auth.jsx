import React from "react";
import "../../css/auth/Auth.css";
import { useDispatch, useSelector } from "react-redux";
import { clearError, logout } from "../../redux/slices/authSlice";
import { closeAuthModal, openAuthModal } from "../../redux/slices/uiSlice";
import Modal from "../common/Modal";
import Signup from "./Signup";
import Login from "./Login";

const Auth = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { authModalOpen, authMode } = useSelector((state) => state.ui);

  const handleOpenModal = (mode) => {
    dispatch(clearError());
    dispatch(openAuthModal(mode));
  };

  const handleCloseModal = () => {
    dispatch(closeAuthModal());
    dispatch(clearError());
  };

  return (
    <>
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
