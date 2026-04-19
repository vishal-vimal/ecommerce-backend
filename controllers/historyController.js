const mongoose = require("mongoose");

const SearchHistory = require("../models/SearchHistory");
const RecentlyViewed = require("../models/RecentlyViewed");
const Order = require("../models/Order");
const Product = require("../models/Product");

const saveSearch = async (req, res) => {
  try {
    const userId = req.user.id;
    const query = req.body?.query?.trim?.() || "";

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required.",
      });
    }

    const existing = await SearchHistory.findOne({ user: userId, query });

    if (existing) {
      existing.updatedAt = new Date();
      await existing.save();

      return res.status(200).json({ success: true, data: existing });
    }

    const search = await SearchHistory.create({
      user: userId,
      query,
    });

    return res.status(201).json({ success: true, data: search });
  } catch (error) {
    console.error("Save search error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getSearchHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const searches = await SearchHistory.find({ user: userId })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: searches });
  } catch (error) {
    console.error("Get search history error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const clearSearchHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    await SearchHistory.deleteMany({ user: userId });

    return res.status(200).json({
      success: true,
      message: "Search history cleared",
    });
  } catch (error) {
    console.error("Clear search history error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteSearchItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid history id",
      });
    }

    await SearchHistory.findOneAndDelete({ _id: id, user: userId });

    return res.status(200).json({
      success: true,
      message: "Search item deleted",
    });
  } catch (error) {
    console.error("Delete search item error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const trackViewedProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await RecentlyViewed.findOneAndUpdate(
      { user: userId, product: productId },
      { viewedAt: new Date() },
      { upsert: true, new: true }
    );

    const count = await RecentlyViewed.countDocuments({ user: userId });
    if (count > 10) {
      const oldest = await RecentlyViewed.find({ user: userId })
        .sort({ viewedAt: 1 })
        .limit(count - 10);
      const idsToDelete = oldest.map((item) => item._id);
      await RecentlyViewed.deleteMany({ _id: { $in: idsToDelete } });
    }

    return res.status(200).json({
      success: true,
      message: "Product view tracked",
    });
  } catch (error) {
    console.error("Track viewed product error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getRecentlyViewed = async (req, res) => {
  try {
    const userId = req.user.id;

    const items = await RecentlyViewed.find({ user: userId })
      .sort({ viewedAt: -1 })
      .populate("product")
      .lean();

    const products = items.map((item) => item.product);

    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Get recently viewed error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getRecentlyOrdered = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({
      user: userId,
      status: { $in: ["shipped", "delivered"] },
    })
      .sort({ createdAt: -1 })
      .populate("items.product")
      .lean();

    const products = orders.flatMap((order) =>
      order.items.map((item) => item.product)
    );

    const uniqueProducts = products.filter(
      (product, index, self) =>
        self.findIndex((item) => item._id.toString() === product._id.toString()) ===
        index
    );

    return res.status(200).json({ success: true, data: uniqueProducts });
  } catch (error) {
    console.error("Get recently ordered error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  saveSearch,
  getSearchHistory,
  clearSearchHistory,
  deleteSearchItem,
  trackViewedProduct,
  getRecentlyViewed,
  getRecentlyOrdered,
};
