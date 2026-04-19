const Cart = require("../models/Cart");
const Product = require("../models/Product");
const mongoose = require("mongoose");

const getPopulatedCart = (userId) =>
  Cart.findOne({ user: userId }).populate({
    path: "items.product",
    populate: {
      path: "relatedProducts",
    },
  });

const MAX_RECOMMENDATIONS = 6;

const getUniqueNonEmptyStrings = (values) =>
  [...new Set(values.filter((value) => typeof value === "string" && value.trim()))];

const getRequestBody = (req) =>
  req.body && typeof req.body === "object" ? req.body : {};

const buildRecommendations = async (cart) => {
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const cartProducts = cart.items
    .map((item) => item.product)
    .filter((product) => product && product._id);

  if (cartProducts.length === 0) {
    return [];
  }

  const cartProductIds = cartProducts.map((product) => product._id.toString());
  const excludedIds = new Set(cartProductIds);
  const recommendations = [];

  const addRecommendation = (product) => {
    if (!product || !product._id) {
      return;
    }

    const productId = product._id.toString();

    if (excludedIds.has(productId)) {
      return;
    }

    excludedIds.add(productId);
    recommendations.push(product);
  };

  for (const product of cartProducts) {
    for (const relatedProduct of product.relatedProducts || []) {
      addRecommendation(relatedProduct);

      if (recommendations.length >= MAX_RECOMMENDATIONS) {
        return recommendations;
      }
    }
  }

  const categories = getUniqueNonEmptyStrings(
    cartProducts.map((product) => product.category)
  );

  if (categories.length > 0 && recommendations.length < MAX_RECOMMENDATIONS) {
    const categoryProducts = await Product.find({
      _id: { $nin: [...excludedIds] },
      category: { $in: categories },
    }).limit(MAX_RECOMMENDATIONS - recommendations.length);

    for (const product of categoryProducts) {
      addRecommendation(product);
    }
  }

  const tags = getUniqueNonEmptyStrings(
    cartProducts.flatMap((product) =>
      Array.isArray(product.tags) ? product.tags : []
    )
  );

  if (tags.length > 0 && recommendations.length < MAX_RECOMMENDATIONS) {
    const tagProducts = await Product.find({
      _id: { $nin: [...excludedIds] },
      tags: { $in: tags },
    }).limit(MAX_RECOMMENDATIONS - recommendations.length);

    for (const product of tagProducts) {
      addRecommendation(product);
    }
  }

  return recommendations;
};

exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity = 1 } = getRequestBody(req);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a positive integer" });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await Cart.findOne({ user: userId });

    if (cart) {
      const existingItemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (existingItemIndex !== -1) {
        cart.items[existingItemIndex].quantity += quantity;
      } else {
        cart.items.push({
          product: productId,
          quantity,
        });
      }

      await cart.save();
      return res.status(200).json(cart);
    }

    cart = await Cart.create({
      user: userId,
      items: [
        {
          product: productId,
          quantity,
        },
      ],
    });

    return res.status(201).json(cart);
  } catch (error) {
    console.error("Error adding to cart:", error);
    return res.status(500).json({ message: error.message });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await getPopulatedCart(userId);

    if (!cart) {
      return res.status(200).json({
        cart: {
          user: userId,
          items: [],
        },
        recommendations: [],
      });
    }

    const recommendations = await buildRecommendations(cart);

    return res.status(200).json({
      cart,
      recommendations,
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    return res.status(500).json({ message: "Unable to fetch cart" });
  }
};

exports.updateCartQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const { quantity } = getRequestBody(req);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a positive integer" });
    }

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (cartItem) => cartItem.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    item.quantity = quantity;
    await cart.save();

    const updatedCart = await getPopulatedCart(userId);
    return res.status(200).json(updatedCart);
  } catch (error) {
    console.error("Error updating cart quantity:", error);
    return res.status(500).json({ message: "Unable to update cart quantity" });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const initialItemCount = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (cart.items.length === initialItemCount) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    await cart.save();

    const updatedCart = await getPopulatedCart(userId);
    return res.status(200).json(updatedCart);
  } catch (error) {
    console.error("Error removing item from cart:", error);
    return res.status(500).json({ message: "Unable to remove item from cart" });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(200).json({ message: "Cart is already empty." });
    }

    cart.items = [];
    await cart.save();

    return res.status(200).json({ message: "Cart cleared successfully." });
  } catch (error) {
    console.error("Error clearing cart:", error);
    return res.status(500).json({ message: "Unable to clear cart" });
  }
};
