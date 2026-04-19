const express = require("express");
  const router = express.Router();
  const authMiddleware = require("../middleware/authMiddleware");
  const {                                                                                                                                                    saveSearch,
    getSearchHistory,                                                                                                                                    
    clearSearchHistory,
    deleteSearchItem,
    trackViewedProduct,
    getRecentlyViewed,
    getRecentlyOrdered
  } = require("../controllers/historyController");

  router.post("/search", authMiddleware, saveSearch);
  router.get("/search", authMiddleware, getSearchHistory);
  router.delete("/search", authMiddleware, clearSearchHistory);
  router.delete("/search/:id", authMiddleware, deleteSearchItem);

  router.post("/view/:productId", authMiddleware, trackViewedProduct);
  router.get("/viewed", authMiddleware, getRecentlyViewed);

  router.get("/ordered", authMiddleware, getRecentlyOrdered);

  module.exports = router;
  
const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({ message: "History route working" });
});

module.exports = router;