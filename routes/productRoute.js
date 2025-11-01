const router = require("express").Router();
const upload = require("../middleware/upload");

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { isLoggedIn } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/isAdmin");

// PUBLIC ROUTES
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// ADMIN ROUTES
router.post(
  "/addproduct",
  isLoggedIn,
  isAdmin,
  upload.single("image"),
  createProduct
);
router.put("/updateProduct/:id", isLoggedIn, isAdmin, updateProduct);
router.delete("/deleteProduct/:id", isLoggedIn, isAdmin, deleteProduct);

module.exports = router;

// console.log(typeof createProduct); // should say 'function'
