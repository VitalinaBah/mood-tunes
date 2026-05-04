import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import User from "../models/User.js";
import MoodSession from "../models/MoodSession.js";
import TrackReaction from "../models/TrackReaction.js";

const router = express.Router();

// Both middlewares applied to every admin route
router.use(authMiddleware, adminMiddleware);

// ── GET /api/admin/users ──────────────────────────────────────────────────────
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    const [sessionCounts, likeCounts] = await Promise.all([
      MoodSession.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 } } }]),
      TrackReaction.aggregate([
        { $match: { reaction: "like" } },
        { $group: { _id: "$userId", count: { $sum: 1 } } },
      ]),
    ]);

    const sessionMap = Object.fromEntries(sessionCounts.map((s) => [s._id.toString(), s.count]));
    const likeMap    = Object.fromEntries(likeCounts.map((l)    => [l._id.toString(), l.count]));

    const result = users.map((u) => ({
      id:        u._id,
      name:      u.name,
      email:     u.email,
      role:      u.role,
      createdAt: u.createdAt,
      sessions:  sessionMap[u._id.toString()] || 0,
      likes:     likeMap[u._id.toString()]    || 0,
    }));

    res.json({ users: result });
  } catch (err) {
    console.error("AdminUsers error:", err);
    res.status(500).json({ message: "Помилка отримання користувачів" });
  }
});

// ── GET /api/admin/tracks ─────────────────────────────────────────────────────
router.get("/tracks", async (req, res) => {
  try {
    const tracks = await TrackReaction.aggregate([
      { $match: { reaction: "like" } },
      {
        $group: {
          _id:       "$trackId",
          trackName: { $first: "$trackName" },
          artist:    { $first: "$artist" },
          imageUrl:  { $first: "$imageUrl" },
          url:       { $first: "$url" },
          mood:      { $first: "$mood" },
          likes:     { $sum: 1 },
        },
      },
      { $sort: { likes: -1 } },
      { $limit: 20 },
    ]);

    res.json({ tracks });
  } catch (err) {
    console.error("AdminTracks error:", err);
    res.status(500).json({ message: "Помилка отримання треків" });
  }
});

export default router;
