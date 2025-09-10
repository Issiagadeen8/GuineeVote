// Contrôleur pour la gestion des élections
import mongoose from "mongoose";
import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import Vote from "../models/Vote.js";

// Créer une nouvelle élection
export const createElection = async (req, res) => {
  try {
    const election = await Election.create(req.body);
    res.status(201).json({ message: "Élection créée", election });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la création", error: err.message });
  }
};

// Récupérer toutes les élections
export const getElections = async (req, res) => {
  try {
    const elections = await Election.find();
    
    // Ajouter les statistiques pour chaque élection
    const electionsWithStats = await Promise.all(
      elections.map(async (election) => {
        const [candidatesCount, totalVotes] = await Promise.all([
          Candidate.countDocuments({ electionId: election._id }),
          Vote.countDocuments({ electionId: election._id })
        ]);
        
        return {
          ...election.toObject(),
          candidatesCount,
          totalVotes
        };
      })
    );
    
    res.status(200).json({ data: electionsWithStats });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};


// Récupérer une élection par ID
export const getElectionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }
    
    const election = await Election.findById(id);
    if (!election) return res.status(404).json({ message: "Élection non trouvée" });
    res.status(200).json({ election });
  } catch (err) {
    res.status(400).json({ message: "ID invalide", error: err.message });
  }
};

// Mettre à jour le statut d'une élection
export const updateElectionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }
    
    const election = await Election.findByIdAndUpdate(id, { status }, { new: true });
    
    if (!election) {
      return res.status(404).json({ message: "Élection non trouvée" });
    }
    
    res.status(200).json({ message: "Statut mis à jour", election });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la mise à jour", error: err.message });
  }
};

// Mettre à jour une élection (données générales)
export const updateElection = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }
    
    const election = await Election.findByIdAndUpdate(id, updates, { new: true });
    if (!election) return res.status(404).json({ message: "Élection non trouvée" });
    res.status(200).json({ message: "Élection mise à jour", election });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la mise à jour", error: err.message });
  }
};

// Supprimer une élection
export const deleteElection = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }
    
    const deleted = await Election.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Élection non trouvée" });
    res.status(200).json({ message: "Élection supprimée" });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression", error: err.message });
  }
};
