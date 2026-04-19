const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const {
  addToWishlist,
  getWishlist,
  moveWishlistItemToCart,
  removeFromWishlist,
} = require("../controllers/wishlistController");

const router = express.Router();

router.get("/", authMiddleware, getWishlist);
router.post("/", authMiddleware, addToWishlist);
router.delete("/:productId", authMiddleware, removeFromWishlist);
router.post("/:productId/move-to-cart", authMiddleware, moveWishlistItemToCart);

module.exports = router;
