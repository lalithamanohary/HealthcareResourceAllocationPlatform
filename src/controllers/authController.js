const jwt = require("jsonwebtoken");

const asyncHandler = require("../middleware/asyncHandler");
const User = require("../models/User");
const JWT_SECRET = process.env.JWT_SECRET || "development_secret_change_me";

const signToken = (userId) =>
  jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const allowedRoles = new Set(["admin", "doctor", "nurse", "patient"]);

const register = asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = normalizeEmail(req.body.email);
  const requestedRole = String(req.body.role || "patient").trim().toLowerCase();

  if (!allowedRoles.has(requestedRole)) {
    res.status(400);
    throw new Error("Invalid role selected.");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error("Email already registered.");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: requestedRole
  });

  const token = signToken(user._id);

  res.status(201).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  });
});

const login = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  const token = signToken(user._id);
  res.status(200).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = { register, login, getMe };
