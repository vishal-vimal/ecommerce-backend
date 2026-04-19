const express = require("express");
const {
  createProduct,
  getProducts,
  getProductById,
} = require("../controllers/productController");
const {
  getProductReviews,
  upsertProductReview,
} = require("../controllers/reviewController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", createProduct);
router.get("/", getProducts);
router.get("/:id/reviews", getProductReviews);
router.post("/:id/reviews", authMiddleware, upsertProductReview);
router.get("/:id", getProductById);

module.exports = router;
