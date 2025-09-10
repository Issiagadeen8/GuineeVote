import express from "express";
import { body } from "express-validator";
import { register, login, getProfile, updateAvatar, updateAdminProfile } from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = express.Router();

// ------------------------
// Inscription d'un nouvel utilisateur (électeur)
// ------------------------
router.post(
  "/register",
  [
    body("nomComplet").notEmpty().withMessage("Le nom complet est obligatoire"),
    body("email").isEmail().withMessage("Email invalide"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Le mot de passe doit contenir au moins 8 caractères"),
   body("numeroTelephone")
  .custom(value => {
    const sanitized = value.replace(/\s+/g, ""); // enlever les espaces
    if (!/^(?:\+?224)?[6-9]\d{8}$/.test(sanitized)) {
      throw new Error("Numéro de téléphone invalide");
    }
    return true;
  }),
  ],
  validateRequest,
  register
);

// ------------------------
// Connexion utilisateur (email ou numéro national)
// ------------------------
router.post(
  "/login",
  [
    body("password").notEmpty().withMessage("Mot de passe obligatoire"),
    body().custom((value) => {
      if (!value.email && !value.nationalId) {
        throw new Error("Email ou numéro national requis");
      }
      return true;
    }),
  ],
  validateRequest,
  login
);

// ------------------------
// Profil utilisateur (connecté)
// ------------------------
router.get("/profile", authenticate, getProfile);

// ------------------------
// Mise à jour de l'avatar
// ------------------------
router.put(
  "/avatar",
  authenticate,
  [
    body("avatarUrl").notEmpty().withMessage("URL de l'avatar requise"),
  ],
  validateRequest,
  updateAvatar
);

// Modification du profil admin (admin connecté)
router.put(
  "/admin/profile",
  authenticate,
  [
    body("nomComplet").optional().isLength({ min: 3 }).withMessage("Le nom doit contenir au moins 3 caractères"),
    body("email").optional().isEmail().withMessage("Email invalide"),
    body("numeroTelephone").optional().custom(value => {
      const sanitized = value.replace(/\s+/g, "");
      if (!/^(?:\+?224)?[6-9]\d{8}$/.test(sanitized)) {
        throw new Error("Numéro de téléphone invalide");
      }
      return true;
    }),
    body("fonction").optional().isString(),
    body("origine").optional().isString(),
    body("nationalite").optional().isString(),
    body("avatarUrl").optional().isString(),
  ],
  validateRequest,
  updateAdminProfile
);

export default router;
