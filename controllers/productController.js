const Product = require("../models/productModel");

// Create Product with file, price array, and category
const createProduct = async (req, res) => {
  try {
    const {
      name,
      origin,
      flavor_notes,
      description,
      price,
      category,
      countInStock,
      rating,
    } = req.body;

    const image = req.file ? req.file.filename : null;

    const product = new Product({
      name,
      origin,
      flavor_notes,
      description,
      price: JSON.parse(price), // Must send as stringified JSON in Postman
      category,
      countInStock,
      rating,
      image,
    });

    await product.save();
    console.log(req.body);

    res.status(201).json({ message: "Product created", product });
  } catch (err) {
    res.status(500).json({
      message: "Product creation failed",
      error: err.message,
    });
  }
};

// Get all products with populated category
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("category");
    res.json(products);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: err.message,
    });
  }
};

// Get single product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch product",
      error: err.message,
    });
  }
};

// Update product (with optional new image)
const updateProduct = async (req, res) => {
  try {
    const updatedFields = { ...req.body };

    // Parse price array if sent
    if (req.body.price) {
      updatedFields.price = JSON.parse(req.body.price);
    }

    // Add new image if uploaded
    if (req.file) {
      updatedFields.image = req.file.filename;
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      updatedFields,
      { new: true }
    );

    res.json({ message: "Product updated", updated });
  } catch (err) {
    res.status(500).json({
      message: "Product update failed",
      error: err.message,
    });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({
      message: "Product deletion failed",
      error: err.message,
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
