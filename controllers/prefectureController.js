// controllers/prefectureController.js
import Prefecture from "../models/Prefecture.js";
import Vote from "../models/Vote.js";

// Créer une nouvelle préfecture
export const createPrefecture = async (req, res) => {
  try {
    const prefecture = await Prefecture.create(req.body);
    res.status(201).json({ message: "Préfecture créée", prefecture });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la création", error: err.message });
  }
};

// Supprimer une préfecture
export const deletePrefecture = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Prefecture.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Préfecture non trouvée" });
    }
    res.status(200).json({ message: "Préfecture supprimée", deleted });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer toutes les préfectures avec le nombre de votes
export const getPrefectures = async (req, res) => {
  try {
    const prefectures = await Prefecture.find();
    
    // Ajouter le nombre de votes pour chaque préfecture
    const prefecturesWithVotes = await Promise.all(
      prefectures.map(async (prefecture) => {
        const voteCount = await Vote.countDocuments({ prefectureId: prefecture._id });
        return {
          ...prefecture.toObject(),
          voteCount
        };
      })
    );
    
    res.status(200).json({ data: prefecturesWithVotes });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};
// Récupérer une préfecture par ID (optionnel)
export const getPrefectureById = async (req, res) => {
  try {
    const { id } = req.params;
    const prefecture = await Prefecture.findById(id);
    if (!prefecture) {
      return res.status(404).json({ message: "Préfecture non trouvée" });
    }
    res.status(200).json({ prefecture });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Mettre à jour une préfecture
export const updatePrefecture = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const prefecture = await Prefecture.findByIdAndUpdate(id, updates, { new: true });
    if (!prefecture) {
      return res.status(404).json({ message: "Préfecture non trouvée" });
    }
    
    res.status(200).json({ message: "Préfecture mise à jour", prefecture });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la mise à jour", error: err.message });
  }
};