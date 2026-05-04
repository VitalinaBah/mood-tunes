import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getTracksByMood } from "../services/lastfmService.js";

const router = express.Router();

const VALID_MOODS = ["happy", "sad", "energetic", "relaxed", "angry", "romantic"];

// ── GET /api/recommendations/:mood?page=1 ────────────────────────────────────
// `page` rotates through Last.fm pages + tags so the "Refresh" button genuinely
// returns a different set of tracks each time.
router.get("/:mood", authMiddleware, async (req, res) => {
  const { mood } = req.params;

  if (!VALID_MOODS.includes(mood)) {
    return res.status(400).json({
      message: `Невірний настрій. Допустимі значення: ${VALID_MOODS.join(", ")}`,
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);

  try {
    const tracks = await getTracksByMood(mood, 15, page);

    if (!tracks || tracks.length === 0) {
      return res.status(404).json({ message: "Треки не знайдено. Спробуйте пізніше." });
    }

    res.json({ mood, page, tracks });
  } catch (err) {
    console.error("Recommendations error:", err);
    res.status(500).json({ message: "Не вдалося отримати рекомендації" });
  }
});

export default router;
