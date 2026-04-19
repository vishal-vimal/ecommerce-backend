const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const {
  deleteReview,
  getProductReviews,
  getUserReviews,
  upsertProductReview,
} = require("../controllers/reviewController");

const router = express.Router({ mergeParams: true });

router.get("/me", authMiddleware, getUserReviews);
router.delete("/:reviewId", authMiddleware, deleteReview);

// POST /api/reviews/:id - create/update review for a product
router.post("/:id", authMiddleware, upsertProductReview);

// GET /api/reviews/:id - get reviews for a product
router.get("/:id", getProductReviews);

module.exports = router;
