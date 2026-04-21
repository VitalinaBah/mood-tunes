import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import authRoutes from "./routes/auth.js";
import moodRoutes from "./routes/mood.js";
import recommendationsRoutes from "./routes/recommendations.js";
import reactionsRoutes from "./routes/reactions.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:5173"] }));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/mood", moodRoutes);
app.use("/api/recommendations", recommendationsRoutes);
app.use("/api/reactions", reactionsRoutes);
app.use("/api/admin", adminRoutes);

// ── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не знайдено" });
});

// ── Global error handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Внутрішня помилка сервера" });
});

// ── Connect to MongoDB and start server ─────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB підключено");
    app.listen(PORT, () => {
      console.log(`🚀 Сервер запущено на http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Помилка підключення до MongoDB:", err.message);
    process.exit(1);
  });
