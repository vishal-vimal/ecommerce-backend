const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/auth");

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "Authorization header is required." });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Authorization token is required." });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const normalizedUserId = decoded.id || decoded.userId;

    if (!normalizedUserId) {
      return res.status(401).json({ message: "Invalid authentication token." });
    }

    req.user = {
      ...decoded,
      id: normalizedUserId,
    };

    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

module.exports = authMiddleware;
