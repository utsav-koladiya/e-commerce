// ============================================================
//  routes/productRoutes.js
//  Routes: Get all, Get one, Create, Update, Delete, Review
// ============================================================

const router  = require("express").Router();
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");

// ─── GET /api/products ───────────────────────────────────────
//  Fetch all products with optional filtering and sorting
//  Query params:
//    ?category=Clothing   → filter by category
//    ?search=shirt        → search by name (case-insensitive)
//    ?sort=price-asc      → sort: price-asc | price-desc | rating | newest
//    ?page=1&limit=12     → pagination
// ─────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { category, search, sort, page = 1, limit = 12 } = req.query;

    // Build the MongoDB query filter
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search) {
      // Search in both name and description fields
      filter.$or = [
        { name:        { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Build sort option
    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort === "price-asc")  sortOption = { price: 1 };
    if (sort === "price-desc") sortOption = { price: -1 };
    if (sort === "rating")     sortOption = { rating: -1 };
    if (sort === "newest")     sortOption = { createdAt: -1 };

    // Pagination
    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);

    // Execute query
    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:     true,
      count:       products.length,
      total,
      page:        Number(page),
      totalPages:  Math.ceil(total / Number(limit)),
      products,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── GET /api/products/:id ───────────────────────────────────
//  Get a single product by its MongoDB ID
// ─────────────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({ success: true, product });

  } catch (err) {
    // Handle invalid MongoDB ObjectId format
    if (err.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── POST /api/products ──────────────────────────────────────
//  Create a new product (Admin only)
//  Body: { name, description, price, category, image, stock, badge }
// ─────────────────────────────────────────────────────────────
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });

  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── PUT /api/products/:id ───────────────────────────────────
//  Update an existing product (Admin only)
//  Body: any product fields to update
// ─────────────────────────────────────────────────────────────
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new:          true,  // Return the updated document
        runValidators: true, // Run schema validators on update
      }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({
      success: true,
      message: "Product updated successfully",
      product,
    });

  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── DELETE /api/products/:id ────────────────────────────────
//  Delete a product (Admin only)
// ─────────────────────────────────────────────────────────────
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ─── POST /api/products/:id/reviews ──────────────────────────
//  Add a review to a product (logged-in users only)
//  Body: { rating, comment }
// ─────────────────────────────────────────────────────────────
router.post("/:id/reviews", protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating) {
      return res.status(400).json({ success: false, message: "Rating is required" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Check if this user already reviewed this product
    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    // Add the new review
    product.reviews.push({
      user:    req.user._id,
      name:    req.user.name,
      rating:  Number(rating),
      comment: comment || "",
    });

    // Recalculate average rating
    product.updateRating();

    await product.save();

    res.status(201).json({
      success: true,
      message: "Review added successfully",
    });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

module.exports = router;
