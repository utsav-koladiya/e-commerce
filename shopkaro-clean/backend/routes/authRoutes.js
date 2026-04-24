// ============================================================
//  routes/authRoutes.js
//  Routes: Register, Login
// ============================================================

const router = require("express").Router();
const jwt    = require("jsonwebtoken");
const User   = require("../models/User");
const { protect } = require("../middleware/auth");

// ─── Helper: Generate JWT token ──────────────────────────────
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || "shopkaro_secret_key",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// ─── POST /api/auth/register ─────────────────────────────────
//  Register a new user account
//  Body: { name, email, password }
// ─────────────────────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Check if email is already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Create the new user (password gets hashed in User model pre-save hook)
    const user = await User.create({ name, email, password });

    // Generate JWT token for immediate login
    const token = generateToken(user._id);

    // Send response (never send password back)
    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id:    user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
    });

  } catch (err) {
    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── POST /api/auth/login ────────────────────────────────────
//  Login with email and password
//  Body: { email, password }
// ─────────────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find user and explicitly include password field (select: false in schema)
    const user = await User.findOne({ email }).select("+password");

    // Check user exists and password matches
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id:    user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── GET /api/auth/me ────────────────────────────────────────
//  Get currently logged-in user's profile
//  Requires: Authorization: Bearer <token>
// ─────────────────────────────────────────────────────────────
router.get("/me", protect, async (req, res) => {
  try {
    // req.user is set by the protect middleware
    res.json({
      success: true,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── PUT /api/auth/update-profile ────────────────────────────
//  Update logged-in user's name, phone, or avatar
//  Body: { name?, phone?, avatar? }
// ─────────────────────────────────────────────────────────────
router.put("/update-profile", protect, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;

    // Build update object with only provided fields
    const updates = {};
    if (name)   updates.name   = name;
    if (phone)  updates.phone  = phone;
    if (avatar) updates.avatar = avatar;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: "Profile updated",
      user: updatedUser.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

module.exports = router;
