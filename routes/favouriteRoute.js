const express = require("express");
const router = express.Router();

const { isLoggedIn } = require("../middleware/authMiddleware"); // ✅ import properly
const ctrl = require("../controllers/favouritecontroller");

const {
  addToFavourites,
  removeFromFavourites,
  getFavourites,
  checkFavourite,
} = require("../controllers/favouritecontroller");

router.post("/", isLoggedIn, ctrl.addToFavourites);
router.delete("/", isLoggedIn, ctrl.removeFromFavourites);
router.get("/", isLoggedIn, ctrl.getFavourites);
router.get("/:productId/check", isLoggedIn, ctrl.checkFavourite);

module.exports = router;
