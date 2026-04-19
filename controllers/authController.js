const User = require("../models/User");
const { generateToken } = require("../config/auth");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const validateCredentials = (email, password) => {
  const errors = [];

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.push("A valid email is required.");
  }

  if (typeof password !== "string" || !PASSWORD_REGEX.test(password)) {
    errors.push("Password must be at least 8 characters and include at least one letter and one number.");
  }

  return errors;
};

const sanitizeUser = (user) => ({
  id: user?._id?.toString?.() || user?.id?.toString?.() || "",
  email: user?.email || "",
});

const getRequestBody = (req) =>
  req.body && typeof req.body === "object" ? req.body : {};

exports.registerUser = async (req, res) => {
  try {
    const body = getRequestBody(req);
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : undefined;
    const password = body.password;
    const errors = validateCredentials(email, password);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists." });
    }

    const user = await User.create({
      email,
      password,
    });

    return res.status(201).json({
      message: "User registered successfully.",
      token: generateToken(user._id.toString()),
      user: sanitizeUser(user),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "User already exists." });
    }

    console.error("ERROR:", err);
    return res.status(500).json({ message: "Unable to register user." });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const body = getRequestBody(req);
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : undefined;
    const password = body.password;
    const errors = validateCredentials(email, password);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.status(200).json({
      message: "Login successful.",
      token: generateToken(user._id.toString()),
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("ERROR:", err);
    return res.status(500).json({ message: "Unable to log in." });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("_id email");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error("Error fetching current user:", error);
    return res.status(500).json({ message: "Unable to fetch current user." });
  }
};
