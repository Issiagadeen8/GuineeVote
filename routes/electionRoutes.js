import express from "express";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { body } from "express-validator";
import {
  createElection,
  getElections,
  getElectionById,
  updateElection,
  updateElectionStatus,
  deleteElection,
} from "../controllers/electionController.js";

const router = express.Router();

// Créer une élection (admin)
router.post("/", authenticate, authorizeRoles("admin"), [
  body("title").notEmpty().withMessage("Titre obligatoire"),
  body("type").notEmpty().withMessage("Type obligatoire"),
  body("dateDebut").notEmpty().withMessage("Date de début obligatoire"),
  body("dateFin").notEmpty().withMessage("Date de fin obligatoire"),
], validateRequest, createElection);

// Lister les élections
router.get("/", authenticate, getElections);

// Obtenir une élection par ID
router.get("/:id", authenticate, getElectionById);

// Mettre à jour une élection complète (admin)
router.patch("/:id", authenticate, authorizeRoles("admin"), updateElection);

// Mettre à jour uniquement le statut (admin)
router.patch("/:id/status", authenticate, authorizeRoles("admin"), updateElectionStatus);

// Supprimer une élection (admin)
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteElection);

export default router;
