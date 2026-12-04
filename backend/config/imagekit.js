import imagekit from "imagekit";
import dotenv from "dotenv";

// Load environment variables from the .env file.
dotenv.config();

// Initialize ImageKit using credentials and endpoint from environment variables.
const ImageKit = new imagekit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

export default ImageKit;
