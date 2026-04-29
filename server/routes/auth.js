import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";

import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// role is embedded in JWT so authMiddleware can check it without a DB query
const generateToken = (userId, role) =>
  jwt.sign({ id: userId, role }, process.env.JWT_SECRET, { expiresIn: "24h" });

const userPayload = (u) => ({
  id:        u._id,
  name:      u.name,
  email:     u.email,
  role:      u.role,
  createdAt: u.createdAt,
});

// ── POST /api/auth/register ──────────────────────────────────────────────────
router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Ім'я має містити мінімум 2 символи"),
    body("email").isEmail().withMessage("Невірний формат email"),
    body("password").isLength({ min: 6 }).withMessage("Пароль має містити мінімум 6 символів"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, password } = req.body;

    try {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: "Користувач з таким email вже існує" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user  = await User.create({ name, email, password: hashedPassword });
      const token = generateToken(user._id, user.role);

      res.status(201).json({ token, user: userPayload(user) });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ message: "Помилка сервера" });
    }
  }
);

// ── POST /api/auth/login ─────────────────────────────────────────────────────
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Невірний формат email"),
    body("password").notEmpty().withMessage("Пароль обов'язковий"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: "Невірний email або пароль" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Невірний email або пароль" });
      }

      const token = generateToken(user._id, user.role);
      res.json({ token, user: userPayload(user) });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Помилка сервера" });
    }
  }
);

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }
    res.json(userPayload(user));
  } catch (err) {
    console.error("GetMe error:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

export default router;
