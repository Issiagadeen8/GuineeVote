// Contrôleur pour la gestion des utilisateurs
import User from "../models/Utilisateurs.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// 💡 Fonction utilitaire pour générer un token JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// 🔹 Inscription d'un nouvel utilisateur (Électeur uniquement)
export const register = async (req, res) => {
  try {
    const { email, nationalId, numeroTelephone } = req.body;

    // Vérification plus robuste de l'unicité
    const orQuery = [];
    if (email) orQuery.push({ email });
    if (nationalId) orQuery.push({ nationalId });
    if (numeroTelephone) orQuery.push({ numeroTelephone });

    if (orQuery.length > 0) {
      const existingUser = await User.findOne({ $or: orQuery });
      if (existingUser) {
        return res.status(400).json({ message: "Un utilisateur avec le même email, numéro d'identification ou téléphone existe déjà." });
      }
    }

    // On s'assure que le rôle est bien 'electeur' et on ignore ce qui pourrait être passé dans le body.
    // Le mot de passe sera haché automatiquement par le hook pre-save du modèle User.
    const userData = { ...req.body, role: 'electeur' };

    const user = await User.create(userData);

    res.status(201).json({ 
      message: "Électeur créé avec succès", 
      user: {
        _id: user._id,
        nomComplet: user.nomComplet,
        email: user.email,
        role: user.role,
        numeroTelephone: user.numeroTelephone,
        nationalId: user.nationalId,
        fonction: user.fonction,
        origine: user.origine,
        nationalite: user.nationalite,
        prefectureId: user.prefectureId,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err) {
    console.error("Erreur lors de l'inscription:", err);
    res.status(400).json({ message: "Erreur lors de l'inscription", error: err.message });
  }
};

// 🔹 Connexion d'un utilisateur
export const login = async (req, res) => {
  try {
    const { email, nationalId, password } = req.body;

    if (!email && !nationalId) {
      return res.status(400).json({ message: "Veuillez fournir email ou numéro d'identification" });
    }

    // Préparer la recherche sur l'email OU le nationalId
    const query = {
      $or: [],
    };
    if (email) query.$or.push({ email });
    if (nationalId) query.$or.push({ nationalId });

    const user = await User.findOne(query.$or.length > 0 ? query : {}).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Identifiant ou mot de passe incorrect" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Identifiant ou mot de passe incorrect" });
    }

    const token = generateToken(user);
    res.status(200).json({ 
      message: "Connexion réussie", 
      token,
      user: {
        _id: user._id,
        nomComplet: user.nomComplet,
        email: user.email,
        role: user.role,
        numeroTelephone: user.numeroTelephone,
        nationalId: user.nationalId,
        fonction: user.fonction,
        origine: user.origine,
        nationalite: user.nationalite,
        prefectureId: user.prefectureId,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// 🔹 Récupérer le profil de l'utilisateur connecté
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password").populate('prefectureId', 'nom region');
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    res.status(200).json({ 
      user: {
        _id: user._id,
        nomComplet: user.nomComplet,
        email: user.email,
        role: user.role,
        numeroTelephone: user.numeroTelephone,
        nationalId: user.nationalId,
        fonction: user.fonction,
        origine: user.origine,
        nationalite: user.nationalite,
        prefectureId: user.prefectureId,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// 🔹 Mettre à jour l'avatar de l'utilisateur
export const updateAvatar = async (req, res) => {
  try {
    const { avatarUrl } = req.body;
    
    if (!avatarUrl) {
      return res.status(400).json({ message: "URL de l'avatar requise" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatarUrl },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.status(200).json({ 
      message: "Avatar mis à jour avec succès",
      user: {
        _id: user._id,
        nomComplet: user.nomComplet,
        email: user.email,
        role: user.role,
        numeroTelephone: user.numeroTelephone,
        nationalId: user.nationalId,
        fonction: user.fonction,
        origine: user.origine,
        nationalite: user.nationalite,
        prefectureId: user.prefectureId,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error("Erreur lors de la mise à jour de l'avatar:", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// 🔹 Mettre à jour le profil d'un admin
export const updateAdminProfile = async (req, res) => {
  try {
    // Vérifier que l'utilisateur est bien admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Accès refusé : réservé aux administrateurs." });
    }
    // Champs modifiables
    const fields = [
      "nomComplet", "email", "numeroTelephone", "fonction", "origine", "nationalite", "avatarUrl"
    ];
    const updates = {};
    fields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    // Mise à jour
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Admin non trouvé" });
    }
    res.status(200).json({
      message: "Profil admin mis à jour avec succès",
      user
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};
