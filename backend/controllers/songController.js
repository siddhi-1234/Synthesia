import axios from "axios";

const getSong = async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.jamendo.com/v3.0/tracks/?client_id=193b073a&format=jsonpretty&limit=15`
    );
    const data = response.data;
    res.status(200).json(data);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error.message });
  }
};

const getPlaylistByTag = async (req, res) => {
  try {
    const tag = (req.params.tag || req.query.tag || "").toString().trim();
    if (!tag) {
      return res.status(400).json({ message: "Tag is required" });
    }
    const limit = parseInt(req.query.limit ?? "10", 10) || 10;
    const clientId = "193b073a";
    const params = {
      client_id: clientId,
      format: "jsonpretty",
      tags: tag,
      limit,
    };
    const response = await axios.get("https://api.jamendo.com/v3.0/tracks/", {
      params,
    });
    return res.status(200).json(response.data);
  } catch (error) {
    console.error(
      "Playlist By Tag Error:",
      error?.response?.data ?? error.message ?? error
    );
    return res.status(500).json({ message: "Failed to fetch" });
  }
};

const toggleFavourite = async (req, res) => {
  try {
    const user = req.user;
    const song = req.body.song;

    const exists = user.favourites.find((fav) => fav.id === song.id);

    if (exists) {
      user.favourites = user.favourites.filter((fav) => fav.id !== song.id);
    } else {
      user.favourites.push(song);
    }

    await user.save();
    return res.status(200).json(user.favourites);
  } catch (error) {
    console.error(error.message);
    return res.status(400).json({ message: "favourites not added" });
  }
};

const searchSongs = async (req, res) => {
  try {
    const query = (req.query.q || "").toString().trim();
    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }
    const limit = parseInt(req.query.limit ?? "15", 10) || 15;
    const clientId = "193b073a";
    const params = {
      client_id: clientId,
      format: "jsonpretty",
      namesearch: query,
      limit,
    };
    const response = await axios.get("https://api.jamendo.com/v3.0/tracks/", {
      params,
    });
    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Search Songs Error:", error);
    return res.status(500).json({ message: "Failed to search songs" });
  }
};

export { getSong, getPlaylistByTag, toggleFavourite, searchSongs };
