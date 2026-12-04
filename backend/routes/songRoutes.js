import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  getPlaylistByTag,
  getSong,
  toggleFavourite,
  searchSongs,
} from "../controllers/songController.js";

const songRouter = express.Router();

songRouter.get("/", getSong);
songRouter.get("/search", searchSongs);
songRouter.get("/playlistByTag/:tag", getPlaylistByTag);
songRouter.post("/favourite", protect, toggleFavourite);
songRouter.get("/favourites", protect, (req, res) => {
  res.json(req.user.favourites);
});

export default songRouter;
