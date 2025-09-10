// server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ⚡ Middlewares
import { limiter } from "./middleware/rateLimit.js";

// ⚡ Routes
import userRoutes from "./routes/userRoutes.js";
import electionRoutes from "./routes/electionRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import voteRoutes from "./routes/voteRoutes.js";
import prefectureRoutes from "./routes/prefectureRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
dotenv.config();

const app = express();
const server = http.createServer(app); // serveur HTTP pour socket.io

// Créer le dossier uploads s'il n'existe pas
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Dossier uploads créé');
}

// Définir l'origine autorisée du frontend
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
  }
});

// 🌐 Middleware global
app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Le middleware cors ci-dessus gère déjà les preflights
app.use(limiter); // limitation des requêtes pour éviter les abus
// app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 🛣 Routes API
app.use("/api/users", userRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/prefectures", prefectureRoutes);
app.use("/api/uploads", uploadRoutes); // route pour l'upload d'images



// 📝 Route test
app.get("/", (req, res) => {
  res.send("Bienvenue sur l'API Guinée-Vote ✅");
});

// ⚡ Socket.io pour le temps réel
io.on("connection", (socket) => {
  console.log("✅ Un utilisateur est connecté :", socket.id);

  // Exemple : écouter un événement côté serveur (optionnel)
  socket.on("vote_cast", (data) => {
    console.log("Vote reçu :", data);

    // Réémettre à tous les clients connectés pour mise à jour temps réel
    io.emit("vote_update", data);
  });

  socket.on("disconnect", () => {
    console.log("❌ Utilisateur déconnecté :", socket.id);
  });
});

// 🔌 Connexion à MongoDB et lancement du serveur
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connecté ✅");
    server.listen(PORT, () => console.log(`Server Express + Socket.io running on port ${PORT}`));
  })
  .catch(err => console.log("Erreur MongoDB:", err));

export { io }; // <-- on exporte io pour l’utiliser dans d’autres fichiers si besoin
