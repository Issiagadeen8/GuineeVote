// middleware/auth.js
import jwt from "jsonwebtoken";
import User from "../models/Utilisateurs.js";

// Authentification
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentification requise" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "Utilisateur non trouvé" });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token invalide" });
  }
};

// Autorisation des rôles
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    next();
  };
};

// phote de profil, administrateur, modérateur, utilisateur
export const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ msg: "Non autorisé" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // informations de l'utilisateur (id, role, etc.)
    next();
  } catch (err) {
    return res.status(401).json({ msg: "Token invalide" });
  }
};
