// models/Prefecture.js
import mongoose from "mongoose";

const prefectureSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  code: { type: String, trim: true },
  region: { type: String, required: true, trim: true },
  population: { type: Number, default: 0 },
  superficie: { type: Number, default: 0 },
  chefLieu: { type: String, trim: true },
  nombreElecteurs: { type: Number, default: 0 },
  nombreBureaux: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Prefecture", prefectureSchema);
