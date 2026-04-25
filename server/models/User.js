import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Ім'я обов'язкове"],
    trim: true,
    minlength: [2, "Ім'я має містити мінімум 2 символи"],
  },
  email: {
    type: String,
    required: [true, "Email обов'язковий"],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, "Пароль обов'язковий"],
    minlength: [6, "Пароль має містити мінімум 6 символів"],
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);
