const router = require("express").Router();
const {
  addCategory,
  getAllCategory,
  getCategoryDetails,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const { isLoggedIn } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/isAdmin");

// Public
router.get("/", getAllCategory);
router.get("/:id", getCategoryDetails);

// Admin only
router.post("/addcategory", isLoggedIn, isAdmin, addCategory);
router.put("/updatecategory/:id", isLoggedIn, isAdmin, updateCategory);
router.delete("/deletecategory/:id", isLoggedIn, isAdmin, deleteCategory);

module.exports = router;
