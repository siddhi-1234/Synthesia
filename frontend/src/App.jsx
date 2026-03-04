import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";
import Homepage from "./pages/Homepage";
import { useSelector } from "react-redux";
import axios from "axios";
import {
  clearError,
  setError,
  setLoading,
  setUser,
} from "./redux/slices/authSlice";
import "./App.css";
import { logout } from "./redux/slices/authSlice";
import ResetPassword from "./components/auth/resetPassword";

function App() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    const storedToken = token || localStorage.getItem("token");
    if (!storedToken || user) return;

    const fetchUser = async () => {
      try {
        dispatch(setLoading(true));
        dispatch(clearError());
        const res = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/api/auth/me`,
          { headers: { Authorization: `Bearer ${storedToken}` } },
        );
        dispatch(setUser({ user: res.data, token: storedToken }));
      } catch (error) {
        console.error("Failed to fetch user data", error);
        dispatch(logout());
        dispatch(
          setError(
            error?.response?.data?.message ||
              "Session expired. Please log in again.",
          ),
        );
      } finally {
        dispatch(setLoading(false));
      }
    };
    fetchUser();
  }, [dispatch, token, user]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<Homepage />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
