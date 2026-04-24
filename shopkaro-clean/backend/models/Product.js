// ============================================================
//  models/Product.js
//  Product schema with reviews sub-document
// ============================================================

const mongoose = require("mongoose");

// ─── Sub-schema: Individual product review ───────────────────
const reviewSchema = new mongoose.Schema(
  {
    // Reference to the user who wrote the review
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },

    // Reviewer's name (stored for quick display)
    name: {
      type:     String,
      required: true,
    },

    // Star rating from 1 to 5
    rating: {
      type:     Number,
      required: true,
      min:      1,
      max:      5,
    },

    // Written review comment
    comment: {
      type:    String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// ─── Main Product Schema ─────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    // Product name/title
    name: {
      type:     String,
      required: [true, "Product name is required"],
      trim:     true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    // Detailed product description
    description: {
      type:     String,
      required: [true, "Product description is required"],
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },

    // Selling price in Indian Rupees
    price: {
      type:     Number,
      required: [true, "Product price is required"],
      min:      [0, "Price cannot be negative"],
    },

    // Product category (used for filtering)
    category: {
      type:     String,
      required: [true, "Category is required"],
      enum:     ["Clothing", "Footwear", "Bags", "Accessories", "Electronics"],
    },

    // Emoji or image URL for product display
    image: {
      type:    String,
      default: "🛍️",
    },

    // Number of items available in stock
    stock: {
      type:    Number,
      default: 0,
      min:     [0, "Stock cannot be negative"],
    },

    // Average rating (auto-calculated from reviews)
    rating: {
      type:    Number,
      default: 0,
      min:     0,
      max:     5,
    },

    // Total number of reviews
    numReviews: {
      type:    Number,
      default: 0,
    },

    // Optional badge label (e.g., "New", "Hot", "Sale")
    badge: {
      type: String,
      enum: ["New", "Hot", "Sale", "Bestseller", "Premium", null],
    },

    // Array of user reviews
    reviews: [reviewSchema],
  },
  {
    timestamps: true,
  }
);

// ─── Method: Recalculate average rating after new review ─────
productSchema.methods.updateRating = function () {
  if (this.reviews.length === 0) {
    this.rating     = 0;
    this.numReviews = 0;
  } else {
    const total     = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.rating     = Math.round((total / this.reviews.length) * 10) / 10;
    this.numReviews = this.reviews.length;
  }
};

module.exports = mongoose.model("Product", productSchema);
