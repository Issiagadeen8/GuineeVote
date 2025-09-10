import Candidate from "../models/Candidate.js";
import mongoose from "mongoose";
import Election from "../models/Election.js";

// Créer un candidat (admin uniquement)
export const createCandidate = async (req, res) => {
  try {
    const { fullname, party, bio, photo, electionId } = req.body;

    if (!fullname || !party || !electionId) {
      return res.status(400).json({ message: "Champs obligatoires manquants" });
    }

    const candidate = await Candidate.create({
      fullname,
      party,
      bio: bio || "",
      photo: photo || "",
      electionId,
    });

    res.status(201).json({ message: "Candidat créé avec succès", candidate });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la création", error: err.message });
  }
};

// Récupérer tous les candidats (sans filtre)
export const getAllCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().populate("electionId", "title");
    res.status(200).json({ data: candidates });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer les candidats pour une élection spécifique
export const getCandidatesByElection = async (req, res) => {
  try {
    const { electionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }

    const candidates = await Candidate.find({ electionId });
    const electionInfo = await Election.findById(electionId);

    res.status(200).json({ candidates, electionInfo });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer un candidat par ID
export const getCandidateById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID de candidat invalide" });
    }

    const candidate = await Candidate.findById(id).populate("electionId", "title");
    
    if (!candidate) {
      return res.status(404).json({ message: "Candidat non trouvé" });
    }

    res.status(200).json({ candidate });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Mettre à jour un candidat (admin uniquement)
export const updateCandidate = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID de candidat invalide" });
    }

    const candidate = await Candidate.findByIdAndUpdate(id, updates, { new: true });
    
    if (!candidate) {
      return res.status(404).json({ message: "Candidat non trouvé" });
    }

    res.status(200).json({ message: "Candidat mis à jour", candidate });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la mise à jour", error: err.message });
  }
};

// Supprimer un candidat (admin uniquement)
export const deleteCandidate = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID de candidat invalide" });
    }

    const candidate = await Candidate.findByIdAndDelete(id);
    
    if (!candidate) {
      return res.status(404).json({ message: "Candidat non trouvé" });
    }

    res.status(200).json({ message: "Candidat supprimé" });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la suppression", error: err.message });
  }
};
