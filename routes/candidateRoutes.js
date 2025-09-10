import express from "express";
import { body } from "express-validator";
import { 
  createCandidate, 
  getAllCandidates,
  getCandidatesByElection,
  getCandidateById,
  updateCandidate, 
  deleteCandidate 
} from "../controllers/candidateController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = express.Router();

// Créer un candidat
router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  [
    body("fullname").notEmpty().withMessage("Nom complet obligatoire"),
    body("party").notEmpty().withMessage("Parti politique obligatoire"),
    body("electionId").notEmpty().withMessage("ID de l'élection obligatoire"),
  ],
  validateRequest,
  createCandidate
);

// Récupérer tous les candidats
router.get("/", authenticate, getAllCandidates);

// Récupérer les candidats d'une élection
router.get("/election/:electionId", authenticate, getCandidatesByElection);

// Récupérer un candidat par ID
router.get("/:id", authenticate, getCandidateById);

// Mettre à jour un candidat
router.patch(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  [
    body("electionId").optional().isMongoId().withMessage("ID de l'élection invalide"),
  ],
  validateRequest,
  updateCandidate
);

// Supprimer un candidat
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteCandidate);

export default router;
