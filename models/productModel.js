// backend/models/productModel.js
const mongoose = require("mongoose");

const priceTierSchema = new mongoose.Schema(
  {
    size: { type: String, required: true }, // e.g., '250 gm'
    price: { type: Number, required: true },
    currency: { type: String, default: "Rs" },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    origin: { type: String },
    flavor_notes: { type: String },
    image: { type: String }, // can be filename or full URL
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    price: [{ type: mongoose.Schema.Types.Mixed }], // allow array of numbers or objects
    prices: [priceTierSchema], // normalized tiers (optional)
    rating: { type: Number, default: 0 },
    countInStock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
