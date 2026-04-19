const mongoose = require("mongoose");

const Product = require("../models/Product");
const Review = require("../models/Review");

const EMPTY_DISTRIBUTION = [5, 4, 3, 2, 1].map((rating) => ({
  rating,
  count: 0,
}));

const formatReview = (review) => ({
  id: review._id.toString(),
  rating: review.rating,
  title: review.title || "",
  comment: review.comment,
  createdAt: review.createdAt,
  updatedAt: review.updatedAt,
  product: review.product?._id
    ? {
        id: review.product._id.toString(),
        name: review.product.name || "Product",
        image: review.product.image || "",
      }
    : null,
  user: {
    id:
      review.user?._id?.toString?.() ||
      review.user?.id?.toString?.() ||
      review.user?.toString?.() ||
      "",
    email: review.user?.email || "Verified customer",
  },
});

const formatReviewResponse = (reviews) => {
  const normalizedReviews = reviews.map((review) => formatReview(review));
  const reviewCount = normalizedReviews.length;
  const totalRating = normalizedReviews.reduce(
    (sum, review) => sum + Number(review.rating || 0),
    0
  );
  const distribution = EMPTY_DISTRIBUTION.map((entry) => ({
    rating: entry.rating,
    count: normalizedReviews.filter((review) => review.rating === entry.rating).length,
  }));

  return {
    reviews: normalizedReviews,
    summary: {
      averageRating:
        reviewCount > 0 ? Number((totalRating / reviewCount).toFixed(1)) : 0,
      reviewCount,
      distribution,
    },
  };
};

const getReviewsForProduct = async (productId) => {
  const reviews = await Review.find({ product: productId })
    .populate("user", "email")
    .sort({ createdAt: -1 });

  return formatReviewResponse(reviews);
};

const ensureProductExists = async (productId) => {
  const product = await Product.findById(productId).select("_id");
  return Boolean(product);
};

exports.getProductReviews = async (req, res) => {
  try {
    const { id: productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const productExists = await ensureProductExists(productId);

    if (!productExists) {
      return res.status(404).json({ message: "Product not found" });
    }

    const reviewData = await getReviewsForProduct(productId);
    return res.status(200).json(reviewData);
  } catch (error) {
    console.error("Error fetching product reviews:", error);
    return res.status(500).json({ message: "Unable to fetch product reviews" });
  }
};

exports.upsertProductReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: productId } = req.params;
    const rating = Number(req.body?.rating);
    const title = req.body?.title?.trim?.() || "";
    const comment = req.body?.comment?.trim?.() || "";

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be an integer between 1 and 5." });
    }

    if (!title) {
      return res.status(400).json({ message: "A review title is required." });
    }

    if (!comment) {
      return res.status(400).json({ message: "A review comment is required." });
    }

    const productExists = await ensureProductExists(productId);

    if (!productExists) {
      return res.status(404).json({ message: "Product not found" });
    }

    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    });

    if (existingReview) {
      existingReview.rating = rating;
      existingReview.title = title;
      existingReview.comment = comment;
      await existingReview.save();
    } else {
      await Review.create({
        user: userId,
        product: productId,
        rating,
        title,
        comment,
      });
    }

    const reviewData = await getReviewsForProduct(productId);

    return res.status(existingReview ? 200 : 201).json({
      message: existingReview
        ? "Your review has been updated."
        : "Your review has been submitted.",
      ...reviewData,
    });
  } catch (error) {
    console.error("Error saving product review:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    return res.status(500).json({ message: "Unable to save product review" });
  }
};

exports.getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user.id })
      .populate("product", "name image")
      .populate("user", "email")
      .sort({ updatedAt: -1, createdAt: -1 });

    return res.status(200).json({
      reviews: reviews.map((review) => formatReview(review)),
    });
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    return res.status(500).json({ message: "Unable to fetch your reviews" });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({ message: "Invalid review id" });
    }

    const review = await Review.findOne({
      _id: reviewId,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    await review.deleteOne();

    return res.status(200).json({ message: "Review deleted successfully." });
  } catch (error) {
    console.error("Error deleting review:", error);
    return res.status(500).json({ message: "Unable to delete review" });
  }
};
