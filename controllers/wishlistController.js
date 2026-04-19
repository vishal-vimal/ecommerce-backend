const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Wishlist = require("../models/Wishlist");

const getPopulatedWishlist = (userId) =>
  Wishlist.findOne({ user: userId }).populate({
    path: "items.product",
    populate: {
      path: "relatedProducts",
    },
  });

const buildEmptyWishlistResponse = (userId) => ({
  wishlist: {
    user: userId,
    items: [],
  },
});

const ensureValidProductId = async (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { error: "Invalid product id" };
  }

  const product = await Product.findById(productId).select("_id");

  if (!product) {
    return { error: "Product not found" };
  }

  return { product };
};

const addProductToCart = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    await Cart.create({
      user: userId,
      items: [
        {
          product: productId,
          quantity: 1,
        },
      ],
    });

    return;
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.items.push({
      product: productId,
      quantity: 1,
    });
  }

  await cart.save();
};

exports.getWishlist = async (req, res) => {
  try {
    const wishlist = await getPopulatedWishlist(req.user.id);

    if (!wishlist) {
      return res.status(200).json(buildEmptyWishlistResponse(req.user.id));
    }

    return res.status(200).json({ wishlist });
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return res.status(500).json({ message: "Unable to fetch wishlist" });
  }
};

exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body || {};
    const validation = await ensureValidProductId(productId);

    if (validation.error) {
      return res.status(validation.error === "Product not found" ? 404 : 400).json({
        message: validation.error,
      });
    }

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: userId,
        items: [{ product: productId }],
      });
    } else if (!wishlist.items.some((item) => item.product.toString() === productId)) {
      wishlist.items.push({ product: productId });
      await wishlist.save();
    }

    const populatedWishlist = await getPopulatedWishlist(userId);

    return res.status(200).json({
      message: "Product saved to wishlist.",
      wishlist: populatedWishlist || buildEmptyWishlistResponse(userId).wishlist,
    });
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    return res.status(500).json({ message: "Unable to update wishlist" });
  }
};

exports.removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    const nextItems = wishlist.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (nextItems.length === wishlist.items.length) {
      return res.status(404).json({ message: "Product not found in wishlist" });
    }

    wishlist.items = nextItems;
    await wishlist.save();

    const populatedWishlist = await getPopulatedWishlist(userId);

    return res.status(200).json({
      message: "Product removed from wishlist.",
      wishlist: populatedWishlist || buildEmptyWishlistResponse(userId).wishlist,
    });
  } catch (error) {
    console.error("Error removing from wishlist:", error);
    return res.status(500).json({ message: "Unable to update wishlist" });
  }
};

exports.moveWishlistItemToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const validation = await ensureValidProductId(productId);

    if (validation.error) {
      return res.status(validation.error === "Product not found" ? 404 : 400).json({
        message: validation.error,
      });
    }

    const wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    const hasProduct = wishlist.items.some(
      (item) => item.product.toString() === productId
    );

    if (!hasProduct) {
      return res.status(404).json({ message: "Product not found in wishlist" });
    }

    await addProductToCart(userId, productId);

    wishlist.items = wishlist.items.filter(
      (item) => item.product.toString() !== productId
    );
    await wishlist.save();

    const populatedWishlist = await getPopulatedWishlist(userId);

    return res.status(200).json({
      message: "Product moved to cart.",
      wishlist: populatedWishlist || buildEmptyWishlistResponse(userId).wishlist,
    });
  } catch (error) {
    console.error("Error moving wishlist item to cart:", error);
    return res.status(500).json({ message: "Unable to move wishlist item to cart" });
  }
};
