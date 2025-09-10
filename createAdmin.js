import mongoose from "mongoose";
import User from "./models/Utilisateurs.js";
import dotenv from "dotenv";
dotenv.config();

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  const adminData = {
    nomComplet: "Administrateur Principal",
    email: "admin@guineevote.com",
    numeroTelephone: "+224600000000",
    password: "admin1234",
    fonction: "Super Admin",
    origine: "Conakry",
    nationalite: "Guinéenne",
    role: "admin",
    nationalId: "10000001",
    prefectureId: "68ab73865ff23d1a2f9131dc", // Remplace par un ObjectId valide
    avatarUrl: null,
  };

  try {
    const admin = await User.create(adminData);
    console.log("Admin créé :", admin);
  } catch (err) {
    console.error("Erreur création admin :", err.message);
  } finally {
    mongoose.connection.close();
  }
}

createAdmin();
