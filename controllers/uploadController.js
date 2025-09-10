import multer from "multer";
import path from "path";
import fs from "fs";
import Candidate from "../models/Candidate.js"; // import du modèle Mongoose

// =========================
// Configuration du stockage
// =========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";

    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Générer un nom unique pour le fichier
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

// =========================
// Filtre pour les fichiers
// =========================
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Type de fichier non supporté. Utilisez JPEG, PNG ou GIF."), false);
  }
};

// =========================
// Configuration de multer
// =========================
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
});

// =========================
// Upload avatar électeur
// =========================
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier fourni" });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    res.status(200).json({
      message: "Avatar uploadé avec succès",
      avatarUrl: fileUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    console.error("Erreur lors de l'upload:", error);
    res.status(500).json({
      message: "Erreur lors de l'upload",
      error: error.message,
    });
  }
};

// =========================
// Upload photo candidat + MAJ BDD
// =========================
export const uploadCandidatePhoto = async (req, res) => {
  try {
    console.log("Fichier reçu:", req.file);
    console.log("Body reçu:", req.body);
    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier fourni" });
    }

    const { candidateId } = req.body;
    if (!candidateId) {
      return res.status(400).json({ message: "ID du candidat requis" });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    // Mise à jour du candidat en base
    const candidate = await Candidate.findByIdAndUpdate(
      candidateId,
      { photo: fileUrl },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: "Candidat non trouvé" });
    }

    res.status(200).json({
      message: "Photo du candidat uploadée et enregistrée avec succès",
      photoUrl: fileUrl,
      candidate,
    });
  } catch (error) {
    console.error("Erreur lors de l'upload:", error);
    res.status(500).json({
      message: "Erreur lors de l'upload",
      error: error.message,
    });
  }
};
