const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({ message: "Search route working" });
});

router.get("/products", (req, res) => {
  const q = req.query.q || "";

  res.json({
    query: q,
    results: [],
    message: "Add DB search logic here"
  });
});

module.exports = router;