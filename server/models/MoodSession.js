import mongoose from "mongoose";

const moodSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  mood: {
    type: String,
    required: true,
    enum: ["happy", "sad", "energetic", "relaxed", "angry", "romantic"],
  },
  intensity: {
    type: Number,
    min: 1,
    max: 5,
    default: 3,
  },
  tracksShown: [{ type: String }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("MoodSession", moodSessionSchema);
