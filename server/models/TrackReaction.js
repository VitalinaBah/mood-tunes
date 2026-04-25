import mongoose from "mongoose";

const trackReactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "MoodSession",
  },
  trackId: {
    type: String,
    required: true,
  },
  trackName: {
    type: String,
    required: true,
  },
  artist: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  url: {
    type: String,
    default: "",
  },
  reaction: {
    type: String,
    enum: ["like", "dislike"],
    required: true,
  },
  mood: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index: один юзер — одна реакція на один трек
trackReactionSchema.index({ userId: 1, trackId: 1 }, { unique: true });

export default mongoose.model("TrackReaction", trackReactionSchema);
