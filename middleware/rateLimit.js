// Middleware de limitation de requêtes pour éviter les abus et attaques par force brute
import rateLimit from "express-rate-limit";

// Crée un middleware qui limite chaque IP à 100 requêtes toutes les 15 minutes
export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Fenêtre de 15 minutes
  max: 1000, // Nombre max de requêtes par IP
  message: "Trop de requêtes, réessayez plus tard.", // Message en cas de dépassement
});
