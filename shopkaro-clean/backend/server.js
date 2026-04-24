// ============================================================
//  ShopKaro - Main Server Entry Point
//  Tech: Node.js + Express + MongoDB (Mongoose)
// ============================================================

const express    = require("express");
const mongoose   = require("mongoose");
const cors       = require("cors");
const dotenv     = require("dotenv");

// Load environment variables from .env file
dotenv.config();

const app = express();

// ─── Middleware ──────────────────────────────────────────────
app.use(cors());                  // Allow cross-origin requests (React frontend)
app.use(express.json());          // Parse incoming JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── API Routes ──────────────────────────────────────────────
app.use("/api/auth",     require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders",   require("./routes/orderRoutes"));

// ─── Health Check Route ──────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ShopKaro API is running ✅",
    version: "1.0.0",
  });
});

// ─── 404 Handler (unknown routes) ───────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ─── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// ─── Database Connection + Server Start ─────────────────────
const PORT     = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopkaro";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1); // Exit process if DB connection fails
  });
