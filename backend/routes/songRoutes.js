import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  getPlaylistByTag,
  getSong,
  toggleFavourite,
  searchSongs,
} from "../controllers/songController.js";

const songRouter = express.Router();

// Public route for retrieving the default song list.
songRouter.get("/", getSong);
// Public route for searching songs by name.
songRouter.get("/search", searchSongs);
// Public route for retrieving songs that match a tag.
songRouter.get("/playlistByTag/:tag", getPlaylistByTag);
// Protected route for adding or removing a favourite song.
songRouter.post("/favourite", protect, toggleFavourite);
// Protected route for returning the authenticated user's favourites.
songRouter.get("/favourites", protect, (req, res) => {
  res.json(req.user.favourites);
});

export default songRouter;
