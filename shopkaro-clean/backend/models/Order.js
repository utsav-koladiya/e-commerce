// ============================================================
//  models/Order.js
//  Order schema with embedded items and shipping info
// ============================================================

const mongoose = require("mongoose");

// ─── Sub-schema: A single item inside an order ───────────────
const orderItemSchema = new mongoose.Schema({
  // Reference to the product (for lookups)
  product: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      "Product",
    required: true,
  },

  // Snapshot of product name at time of order
  name: {
    type:     String,
    required: true,
  },

  // Snapshot of price at time of order (price may change later)
  price: {
    type:     Number,
    required: true,
    min:      0,
  },

  // Quantity ordered
  qty: {
    type:     Number,
    required: true,
    min:      [1, "Quantity must be at least 1"],
  },

  // Snapshot of product image
  image: {
    type:    String,
    default: "🛍️",
  },
});

// ─── Sub-schema: Delivery address ───────────────────────────
const shippingSchema = new mongoose.Schema({
  name:    { type: String, required: true },   // Recipient name
  phone:   { type: String, required: true },   // Contact number
  address: { type: String, required: true },   // Street / flat / building
  city:    { type: String, required: true },   // City
  state:   { type: String, default: "" },      // State (optional)
  pin:     { type: String, required: true },   // PIN code
});

// ─── Main Order Schema ───────────────────────────────────────
const orderSchema = new mongoose.Schema(
  {
    // User who placed the order
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },

    // List of ordered items (embedded documents)
    items: {
      type:     [orderItemSchema],
      required: true,
      validate: {
        validator: (arr) => arr.length > 0,
        message:   "Order must have at least one item",
      },
    },

    // Delivery address details
    shipping: {
      type:     shippingSchema,
      required: true,
    },

    // Total order amount in Rupees
    totalAmount: {
      type:     Number,
      required: true,
      min:      [0, "Total amount cannot be negative"],
    },

    // Delivery charge (0 = free shipping)
    deliveryCharge: {
      type:    Number,
      default: 0,
    },

    // Current status of the order
    status: {
      type:    String,
      enum:    ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },

    // Payment flag
    isPaid: {
      type:    Boolean,
      default: false,
    },

    // When payment was made
    paidAt: {
      type: Date,
    },

    // Tracking number (filled when shipped)
    trackingNumber: {
      type:    String,
      default: "",
    },
  },
  {
    timestamps: true, // createdAt = order date, updatedAt = last update
  }
);

// ─── Virtual: Calculate total items count ───────────────────
orderSchema.virtual("itemCount").get(function () {
  return this.items.reduce((total, item) => total + item.qty, 0);
});

module.exports = mongoose.model("Order", orderSchema);
