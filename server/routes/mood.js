import express from "express";
import { body, validationResult } from "express-validator";
import authMiddleware from "../middleware/authMiddleware.js";
import MoodSession from "../models/MoodSession.js";

const router = express.Router();

// ── POST /api/mood ────────────────────────────────────────────────────────────
router.post(
  "/",
  authMiddleware,
  [
    body("mood")
      .notEmpty()
      .isIn(["happy", "sad", "energetic", "relaxed", "angry", "romantic"])
      .withMessage("Невірний настрій"),
    body("intensity")
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage("Інтенсивність має бути від 1 до 5"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { mood, intensity = 3, tracksShown = [] } = req.body;

    try {
      const session = await MoodSession.create({
        userId: req.user.id,
        mood,
        intensity,
        tracksShown,
      });

      res.status(201).json({ session, sessionId: session._id });
    } catch (err) {
      console.error("CreateMoodSession error:", err);
      res.status(500).json({ message: "Помилка створення сесії" });
    }
  }
);

// ── GET /api/mood/history ────────────────────────────────────────────────────
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const sessions = await MoodSession.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ sessions, history: sessions });
  } catch (err) {
    console.error("GetHistory error:", err);
    res.status(500).json({ message: "Помилка отримання історії" });
  }
});

// ── DELETE /api/mood/:id ─────────────────────────────────────────────────────
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const session = await MoodSession.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!session) {
      return res.status(404).json({ message: "Сесію не знайдено" });
    }

    await session.deleteOne();
    res.json({ message: "Сесію видалено" });
  } catch (err) {
    console.error("DeleteSession error:", err);
    res.status(500).json({ message: "Помилка видалення сесії" });
  }
});

export default router;
