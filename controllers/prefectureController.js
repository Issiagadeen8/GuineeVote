// controllers/prefectureController.js
import Prefecture from "../models/Prefecture.js"; // Assure-toi d'avoir le modèle Prefecture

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

// Récupérer toutes les préfectures (optionnel)
export const getPrefectures = async (req, res) => {
  try {
    const prefectures = await Prefecture.find();
    res.status(200).json({ data: prefectures });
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
}