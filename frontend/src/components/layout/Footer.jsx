import React from "react";

import SongDetail from "../player/SongDetail";
import ControlArea from "../player/ControlArea";
import Features from "../player/Features";

import "../../css/footer/Footer.css";

// Render the persistent player controls and song information in the page footer.
const Footer = ({ playerState, playerControls, playerFeatures }) => {
  // static player state (dummy)
  /* const playerState = {
    currentSong: {
      name: "Believer",
      artist_name: "Imagine Dragons",
      image:
        "https://upload.wikimedia.org/wikipedia/en/5/5c/Imagine-Dragons-Believer-art.jpg",
    },
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 50,
  }; */

  return (
    <footer className="footer-root footer-glow">
      {/* Display the current track details. */}
      <SongDetail currentSong={playerState.currentSong} />
      {/* Provide playback controls and progress information. */}
      <ControlArea playerState={playerState} playerControls={playerControls} />
      {/* Display extra player controls and feature actions. */}
      <Features playerState={playerState} playerFeatures={playerFeatures} />
    </footer>
  );
};

export default Footer;
