// ============================================================
//  middleware/auth.js
//  JWT authentication + role-based access control
// ============================================================

const jwt  = require("jsonwebtoken");
const User = require("../models/User");

// ─── protect ─────────────────────────────────────────────────
//  Verifies the JWT token sent in the Authorization header.
//  Usage: router.get("/profile", protect, handler)
// ─────────────────────────────────────────────────────────────
exports.protect = async (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // No token found → reject request
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please log in first.",
    });
  }

  try {
    // Verify and decode the token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "shopkaro_secret_key"
    );

    // Attach the user to the request (exclude password field)
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User belonging to this token no longer exists.",
      });
    }

    next(); // Proceed to the next middleware / route handler

  } catch (err) {
    // Handle expired or invalid tokens
    let message = "Token is invalid. Please log in again.";
    if (err.name === "TokenExpiredError") {
      message = "Token has expired. Please log in again.";
    }
    return res.status(401).json({ success: false, message });
  }
};

// ─── adminOnly ───────────────────────────────────────────────
//  Ensures the logged-in user has the "admin" role.
//  Must be used AFTER protect middleware.
//  Usage: router.delete("/:id", protect, adminOnly, handler)
// ─────────────────────────────────────────────────────────────
exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next(); // User is admin, allow access
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin privileges required.",
  });
};
