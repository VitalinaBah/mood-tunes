import express from "express";
import { body, validationResult } from "express-validator";
import authMiddleware from "../middleware/authMiddleware.js";
import TrackReaction from "../models/TrackReaction.js";

const router = express.Router();

// ── POST /api/reactions ───────────────────────────────────────────────────────
router.post(
  "/",
  authMiddleware,
  [
    body("trackId").notEmpty().withMessage("trackId обов'язковий"),
    body("trackName").notEmpty().withMessage("trackName обов'язковий"),
    body("artist").notEmpty().withMessage("artist обов'язковий"),
    body("reaction")
      .isIn(["like", "dislike"])
      .withMessage("Реакція має бути 'like' або 'dislike'"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { trackId, trackName, artist, imageUrl, url, sessionId, reaction, mood } = req.body;

    try {
      // Upsert: оновити якщо вже є, створити якщо нема
      const result = await TrackReaction.findOneAndUpdate(
        { userId: req.user.id, trackId },
        {
          $set: {
            trackName,
            artist,
            imageUrl: imageUrl || "",
            url: url || "",
            sessionId: sessionId || null,
            reaction,
            mood: mood || "",
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      res.status(201).json({ reaction: result });
    } catch (err) {
      console.error("AddReaction error:", err);
      res.status(500).json({ message: "Помилка збереження реакції" });
    }
  }
);

// ── GET /api/reactions/liked ──────────────────────────────────────────────────
router.get("/liked", authMiddleware, async (req, res) => {
  try {
    const reactions = await TrackReaction.find({
      userId: req.user.id,
      reaction: "like",
    }).sort({ createdAt: -1 });

    res.json({ reactions, tracks: reactions });
  } catch (err) {
    console.error("GetLiked error:", err);
    res.status(500).json({ message: "Помилка отримання улюблених треків" });
  }
});

// ── DELETE /api/reactions/:id ─────────────────────────────────────────────────
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const reaction = await TrackReaction.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!reaction) {
      return res.status(404).json({ message: "Реакцію не знайдено" });
    }

    await reaction.deleteOne();
    res.json({ message: "Реакцію видалено" });
  } catch (err) {
    console.error("DeleteReaction error:", err);
    res.status(500).json({ message: "Помилка видалення реакції" });
  }
});

export default router;
