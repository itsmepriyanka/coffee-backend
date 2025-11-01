const User = require("../models/userModel");
const Product = require("../models/productModel");

// Add to favourites
const addToFavourites = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.id;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check if already in favourites
    if (user.favourites.includes(productId)) {
      return res.status(400).json({ message: "Already in favourites" });
    }

    // Add to favourites
    user.favourites.push(productId);
    await user.save();

    res.json({ message: "Added to favourites", favourites: user.favourites });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to add to favourites", error: error.message });
  }
};

// Remove from favourites
const removeFromFavourites = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.id;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Remove from favourites
    user.favourites = user.favourites.filter(
      (id) => id.toString() !== productId
    );
    await user.save();

    res.json({
      message: "Removed from favourites",
      favourites: user.favourites,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Failed to remove from favourites",
        error: error.message,
      });
  }
};

// Get all favourites
const getFavourites = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find user and populate favourites
    const user = await User.findById(userId).populate("favourites");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ favourites: user.favourites });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch favourites", error: error.message });
  }
};

// Check if product is in favourites
const checkFavourite = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isFavourite = user.favourites.some(
      (id) => id.toString() === productId
    );

    res.json({ isFavourite });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to check favourite", error: error.message });
  }
};

module.exports = {
  addToFavourites,
  removeFromFavourites,
  getFavourites,
  checkFavourite,
};
