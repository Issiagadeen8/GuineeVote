// routes/prefectureRoutes.js
import express from "express";
import { createPrefecture, deletePrefecture, getPrefectures, getPrefectureById, updatePrefecture } from "../controllers/prefectureController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// Seul admin peut créer, modifier ou supprimer
router.post("/", authenticate, authorizeRoles("admin"), createPrefecture);
router.put("/:id", authenticate, authorizeRoles("admin"), updatePrefecture);
router.delete("/:id", authenticate, authorizeRoles("admin"), deletePrefecture);

// Seed rapide si vide (admin uniquement)
router.post("/seed-if-empty", authenticate, authorizeRoles("admin"), async (req, res, next) => {
  try {
    const { default: Prefecture } = await import("../models/Prefecture.js");
    const count = await Prefecture.countDocuments();
    if (count > 0) return res.json({ message: "Déjà peuplé", count });
    const names = [
      "CONAKRY",
      "KINDIA",
      "MAMOU",
      "FARANAH",
      "KANAKAN",
      "BOKE",
      "N'ZEREKORE",
      "LABE",
    ];
    const docs = await Prefecture.insertMany(names.map(n => ({ name: n })));
    res.json({ message: "Préfectures créées", count: docs.length });
  } catch (e) {
    next(e);
  }
});

// Tous peuvent voir la liste (public)
router.get("/", getPrefectures);
// Optionnel: Récupérer une préfecture par ID (public)
router.get("/:id", getPrefectureById);

export default router;
