import express from "express";
import { body } from "express-validator";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createVote, getUserVotes, getResults, checkFraudStatus } from "../controllers/voteController.js";

const router = express.Router();

// ------------------------
// Voter pour un candidat (électeur ou admin)
// ------------------------
router.post(
  "/",
  authenticate,
  authorizeRoles("electeur", "admin"), // admin peut aussi voter
  [
    body("candidateId").notEmpty().withMessage("ID du candidat obligatoire"),
    body("electionId").notEmpty().withMessage("ID de l'élection obligatoire"),
    body("prefectureId").notEmpty().withMessage("ID de la préfecture obligatoire"),
  ],
  validateRequest,
  createVote
);

// ------------------------
// Obtenir les résultats d'une élection
// ------------------------
router.get("/:electionId/results", authenticate, getResults);

// ------------------------
// Vérifier le statut de fraude par préfecture
// ------------------------
router.get("/:electionId/fraud-check", authenticate, authorizeRoles("admin"), checkFraudStatus);

// ------------------------
// Optionnel : récupérer les votes de l'utilisateur connecté
// ------------------------
router.get("/user", authenticate, getUserVotes);

export default router;
