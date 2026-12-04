import axios from "axios";

// Fetch a default list of songs from the Jamendo API.
const getSong = async (req, res) => {
  try {
    // Request 15 tracks using the configured Jamendo client ID.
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

// Fetch a playlist filtered by one or more track tags.
const getPlaylistByTag = async (req, res) => {
  try {
    // Accept the tag from either the route parameter or query string.
    const tag = (req.params.tag || req.query.tag || "").toString().trim();
    if (!tag) {
      return res.status(400).json({ message: "Tag is required" });
    }
    // Use a default limit of 10 when no valid limit is supplied.
    const limit = parseInt(req.query.limit ?? "10", 10) || 10;
    const clientId = "193b073a";
    // Configure Jamendo query parameters for the tag-based request.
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

// Add or remove a song from the authenticated user's favourites.
const toggleFavourite = async (req, res) => {
  try {
    const user = req.user;
    const song = req.body.song;

    // Check whether this song is already in the user's favourites.
    const exists = user.favourites.find((fav) => fav.id === song.id);

    if (exists) {
      // Remove the matching song if it is already favourited.
      user.favourites = user.favourites.filter((fav) => fav.id !== song.id);
    } else {
      // Otherwise, add the song to the favourites array.
      user.favourites.push(song);
    }

    // Persist the updated favourites list.
    await user.save();
    return res.status(200).json(user.favourites);
  } catch (error) {
    console.error(error.message);
    return res.status(400).json({ message: "favourites not added" });
  }
};

// Search Jamendo tracks by name.
const searchSongs = async (req, res) => {
  try {
    // Read and validate the search query.
    const query = (req.query.q || "").toString().trim();
    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }
    // Use a default result limit of 15.
    const limit = parseInt(req.query.limit ?? "15", 10) || 15;
    const clientId = "193b073a";
    // Configure Jamendo parameters for the name search.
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
