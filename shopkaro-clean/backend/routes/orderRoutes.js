// ============================================================
//  routes/orderRoutes.js
//  Routes: Place order, My orders, All orders (admin), Update status
// ============================================================

const router = require("express").Router();
const Order  = require("../models/Order");
const { protect, adminOnly } = require("../middleware/auth");

// ─── POST /api/orders ────────────────────────────────────────
//  Place a new order (logged-in users only)
//  Body: { items: [...], shipping: {...}, totalAmount }
// ─────────────────────────────────────────────────────────────
router.post("/", protect, async (req, res) => {
  try {
    const { items, shipping, totalAmount, deliveryCharge } = req.body;

    // Validate required fields
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item",
      });
    }

    if (!shipping || !shipping.name || !shipping.address || !shipping.city || !shipping.pin) {
      return res.status(400).json({
        success: false,
        message: "Shipping details are incomplete",
      });
    }

    if (!totalAmount || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid total amount",
      });
    }

    // Create the order linked to the logged-in user
    const order = await Order.create({
      user:           req.user._id,
      items,
      shipping,
      totalAmount,
      deliveryCharge: deliveryCharge || 0,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });

  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── GET /api/orders/my ──────────────────────────────────────
//  Get all orders placed by the currently logged-in user
// ─────────────────────────────────────────────────────────────
router.get("/my", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 }) // Newest orders first
      .populate("items.product", "name image price"); // Attach product details

    res.json({
      success: true,
      count:   orders.length,
      orders,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── GET /api/orders/:id ─────────────────────────────────────
//  Get a single order by ID (owner or admin only)
// ─────────────────────────────────────────────────────────────
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.product", "name image price");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Only allow the order owner or an admin to view the order
    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      });
    }

    res.json({ success: true, order });

  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── GET /api/orders ─────────────────────────────────────────
//  Get ALL orders in the system (Admin only)
//  Query: ?status=Pending&page=1&limit=20
// ─────────────────────────────────────────────────────────────
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate("user", "name email phone"); // Attach user info

    res.json({
      success:    true,
      count:      orders.length,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      orders,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── PATCH /api/orders/:id/status ────────────────────────────
//  Update order status (Admin only)
//  Body: { status: "Processing" | "Shipped" | "Delivered" | "Cancelled" }
// ─────────────────────────────────────────────────────────────
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value. Must be one of: " + validStatuses.join(", "),
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.json({
      success: true,
      message: `Order status updated to "${status}"`,
      order,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

module.exports = router;
