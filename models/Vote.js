// models/Vote.js
import mongoose from "mongoose";

const voteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
 prefectureId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Prefecture",
    },

    dateVote: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Vérification de double vote par utilisateur par élection
voteSchema.index({ userId: 1, electionId: 1 }, { unique: true });

const Vote = mongoose.model("Vote", voteSchema);
export default Vote;
