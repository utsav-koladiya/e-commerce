// ============================================================
//  models/User.js
//  User schema with password hashing via bcryptjs
// ============================================================

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // Full name of the user
    name: {
      type:     String,
      required: [true, "Name is required"],
      trim:     true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    // Unique email address (used for login)
    email: {
      type:     String,
      required: [true, "Email is required"],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },

    // Hashed password (never stored in plain text)
    password: {
      type:      String,
      required:  [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select:    false, // Don't return password in queries by default
    },

    // User role: regular user or admin
    role: {
      type:    String,
      enum:    ["user", "admin"],
      default: "user",
    },

    // Optional: profile picture URL
    avatar: {
      type:    String,
      default: "",
    },

    // Optional: phone number
    phone: {
      type:    String,
      default: "",
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// ─── Pre-save Hook: Hash password before saving ──────────────
userSchema.pre("save", async function (next) {
  // Only hash if password was modified (not on other updates)
  if (!this.isModified("password")) return next();

  // Generate salt and hash password
  const salt    = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance Method: Compare entered password with hash ─────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ─── Instance Method: Return safe user object (no password) ──
userSchema.methods.toSafeObject = function () {
  return {
    id:        this._id,
    name:      this.name,
    email:     this.email,
    role:      this.role,
    avatar:    this.avatar,
    phone:     this.phone,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
