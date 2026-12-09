import React from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { IoIosSettings } from "react-icons/io";
import logo from "../../assets/wsa-logo.jpg";
import "../../css/sidemenu/SideMenu.css";
import { CiUser } from "react-icons/ci";
import { AiOutlineHome, AiOutlineSearch, AiOutlineHeart } from "react-icons/ai";
import { openAuthModal } from "../../redux/slices/uiSlice";

// Provide primary navigation and the signed-in user's profile controls.
const SideMenu = ({ setView, view, onOpenEditProfile }) => {
  const dispatch = useDispatch();
  // Read authentication and profile data from Redux.
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const displayUser = {
    name: user?.name || "Guest",
    avatar: user?.avatar || "",
  };

  // Require authentication before allowing access to search.
  const handleSearchClick = () => {
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    setView("search");
  };

  // Require authentication before showing favourite songs.
  const handleFavouriteClick = () => {
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    setView("favourite");
  };

  // Highlight the navigation button that matches the active view.
  const getNavBtnClass = (item) =>
    `sidemenu-nav-btn ${view === item ? "active" : ""}`;
  return (
    <>
      <aside className="sidemenu-root">
        {/* Logo */}
        <div className="sidemenu-header">
          <img src={logo} alt="wsa-logo" className="sidemenu-logo-img" />
          <h2 className="sidemenu-logo-title">Synthesia</h2>
        </div>
        {/* Navigation */}
        <nav className="sidemenu-nav" aria-label="Main navigation">
          <ul className="sidemenu-nav-list">
            <li>
              <button
                className={getNavBtnClass("home")}
                onClick={() => setView("home")}
              >
                <AiOutlineHome className="sidemenu-nav-icon" size={18} />
                <span>Home</span>
              </button>
            </li>
            <li>
              <button
                onClick={handleSearchClick}
                className={getNavBtnClass("search")}
              >
                <AiOutlineSearch className="sidemenu-nav-icon" size={18} />
                <span> Search</span>
              </button>
            </li>
            <li>
              <button
                className={getNavBtnClass("favourite")}
                onClick={handleFavouriteClick}
              >
                <AiOutlineHeart size={18} />
                <span>Favourite</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="flex-1"></div>
        {/* Show the current profile name and edit control. */}
        <div className="sidemenu-profile-row">
          <div className="profile-placeholder">
            <CiUser size={30} />
          </div>

          <div className="sidemenu-username-wrapper">
            <div className="sidemenu-username">{displayUser.name}</div>
          </div>
          {isAuthenticated && (
            <div className="settings-container">
              <button
                type="button"
                className="sidemenu-settings-btn"
                onClick={onOpenEditProfile}
              >
                <IoIosSettings size={20} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default SideMenu;
