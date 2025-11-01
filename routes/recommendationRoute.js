const router = require("express").Router();
const {
  getContentRecommendations,
  getCollaborativeRecommendations,
  getDiscountRecommendations,
} = require("../controllers/recommendationController");

// /api/recommendations/content/:productId
router.get("/content/:productId", getContentRecommendations);

// /api/recommendations/collab/:userId
router.get("/collab/:userId", getCollaborativeRecommendations);

// /api/recommendations/discounts/:userId (optional userId for personalization)
router.get("/discounts/:userId", getDiscountRecommendations);

module.exports = router;
