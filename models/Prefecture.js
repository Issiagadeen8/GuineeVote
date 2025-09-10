// models/Prefecture.js
import mongoose from "mongoose";

const prefectureSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  region: { type: String, required: true, trim: true }, // ex: "Kindia", "Labé", etc.
}, { timestamps: true });

export default mongoose.model("Prefecture", prefectureSchema);
