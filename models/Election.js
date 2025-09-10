// models/Election.js
import mongoose from "mongoose";

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Le titre de l'élection est obligatoire"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ["presidentielle", "legislative", "communale"],
      required: [true, "Le type d'élection est obligatoire"],
    },
    dateDebut: {
      type: Date,
      required: [true, "La date de début est obligatoire"],
    },
    dateFin: {
      type: Date,
      required: [true, "La date de fin est obligatoire"],
    },
    status: {
      type: String,
      enum: ["a_venir", "en_cours", "terminee"],
      default: "a_venir",
    },
  },
  { timestamps: true }
);

const Election = mongoose.model("Election", electionSchema);
export default Election;
