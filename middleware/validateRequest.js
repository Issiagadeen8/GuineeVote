// Middleware pour valider les données envoyées dans les requêtes HTTP
import { validationResult } from "express-validator";

// Vérifie les erreurs de validation et renvoie une réponse si des erreurs sont présentes
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Si des erreurs sont détectées, on renvoie un statut 400 avec la liste des erreurs
    return res.status(400).json({ errors: errors.array() });
  }
  // Si aucune erreur, on passe au middleware suivant
  next();
};
