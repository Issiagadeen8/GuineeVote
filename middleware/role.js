export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    next();
  };
};

import express from "express";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
import { createPrefecture, deletePrefecture } from "../controllers/prefectureController.js";

const router = express.Router();

// Créer une préfecture → seul admin
router.post("/", authenticate, authorizeRoles("admin"), createPrefecture);

// Supprimer une préfecture → seul admin
router.delete("/:id", authenticate, authorizeRoles("admin"), deletePrefecture);

export default router;

