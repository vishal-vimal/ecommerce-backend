const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const {
  saveSearch,
  getSearchHistory,
  clearSearchHistory,
  deleteSearchItem,
  trackViewedProduct,
  getRecentlyViewed,
  getRecentlyOrdered,
} = require("../controllers/historyController");

const router = express.Router();

router.post("/", authMiddleware, saveSearch);
router.get("/", authMiddleware, getSearchHistory);
router.delete("/", authMiddleware, clearSearchHistory);
router.delete("/:id", authMiddleware, deleteSearchItem);
router.post("/view/:productId", authMiddleware, trackViewedProduct);
router.get("/viewed", authMiddleware, getRecentlyViewed);
router.get("/ordered", authMiddleware, getRecentlyOrdered);

module.exports = router;
