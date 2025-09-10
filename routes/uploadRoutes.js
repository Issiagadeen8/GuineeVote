import express from "express";
import { upload, uploadAvatar, uploadCandidatePhoto } from "../controllers/uploadController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// ========================
// Upload avatar utilisateur (électeur)
// ========================
router.post(
  "/avatar",
  authenticate,
  upload.single("avatar"),
  uploadAvatar
);

// ========================
// Upload photo candidat (admin seulement)
// ========================
router.post(
  "/candidate-photo",
  authenticate,
  authorizeRoles("admin"),
  upload.single("photo"), // "photo" doit correspondre au fieldName côté front
  uploadCandidatePhoto
);

export default router;
