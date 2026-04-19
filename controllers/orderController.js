const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");

const getPopulatedCart = (userId) =>
  Cart.findOne({ user: userId }).populate("items.product");

const sanitizeString = (value) =>
  typeof value === "string" ? value.trim() : "";

const normalizeShippingAddress = (shippingAddress) => {
  if (!shippingAddress || typeof shippingAddress !== "object") {
    return null;
  }

  const normalizedAddressLine1 =
    sanitizeString(shippingAddress.addressLine1) || sanitizeString(shippingAddress.address);

  return {
    fullName: sanitizeString(shippingAddress.fullName),
    phone: sanitizeString(shippingAddress.phone),
    addressLine1: normalizedAddressLine1,
    addressLine2: sanitizeString(shippingAddress.addressLine2),
    city: sanitizeString(shippingAddress.city),
    state: sanitizeString(shippingAddress.state),
    postalCode: sanitizeString(shippingAddress.postalCode),
    country: sanitizeString(shippingAddress.country),
  };
};

const validateOrderPayload = (shippingAddress, paymentMethod) => {
  const errors = [];

  if (!shippingAddress) {
    errors.push("Shipping address is required.");
  } else {
    const requiredFields = [
      ["fullName", "Shipping full name is required."],
      ["addressLine1", "Shipping address is required."],
      ["city", "Shipping city is required."],
      ["postalCode", "Shipping postal code is required."],
      ["country", "Shipping country is required."],
    ];

    requiredFields.forEach(([field, message]) => {
      if (!shippingAddress[field]) {
        errors.push(message);
      }
    });
  }

  if (!sanitizeString(paymentMethod)) {
    errors.push("Payment method is required.");
  }

  return errors;
};

exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const shippingAddress = normalizeShippingAddress(body.shippingAddress);
    const paymentMethod = sanitizeString(body.paymentMethod);
    const validationErrors = validateOrderPayload(shippingAddress, paymentMethod);
    const cart = await getPopulatedCart(userId);

    if (validationErrors.length > 0) {
      return res.status(400).json({ errors: validationErrors });
    }

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty." });
    }

    const invalidCartItem = cart.items.find(
      (item) => !item.product || typeof item.product.price !== "number"
    );

    if (invalidCartItem) {
      return res.status(400).json({ message: "Some cart items are no longer available." });
    }

    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
    });

    cart.items = [];
    await cart.save();

    return res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    return res.status(500).json({ message: "Unable to create order" });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return res.status(500).json({ message: "Unable to fetch orders" });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order id" });
    }

    const order = await Order.findOne({ _id: id, user: userId });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error("Error fetching order:", error);
    return res.status(500).json({ message: "Unable to fetch order" });
  }
};
