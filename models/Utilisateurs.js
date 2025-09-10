import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";

const userSchema = new mongoose.Schema(
    {
    nomComplet: {
      type: String,
      required: [true, "Le nom complet est obligatoire"],
      trim: true,
      minlength: [3, "Le nom doit contenir au moins 3 caractères"],
    },

    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: "Email invalide",
      },
    },

    numeroTelephone: {
      type: String,
      required: [true, "Le numéro de téléphone est obligatoire"],
      match: [/^\+?[0-9]{10,15}$/, "Numéro de téléphone invalide"],
    },

    password: {
      type: String,
      required: [true, "Le mot de passe est obligatoire"],
      minlength: [8, "Le mot de passe doit contenir au moins 8 caractères"],
      select: false, // on ne renvoie jamais le password dans les requêtes
    },

    fonction: {
      type: String,
      trim: true,
    },

    origine: {
      type: String,
      required: [true, "L'origine est obligatoire"],
      trim: true,
    },

    nationalite: {
      type: String,
      required: [true, "La nationalité est obligatoire"],
      trim: true,
      default: 'Guinéenne'
    },

    role: {
      type: String,
      enum: ["admin", "electeur"],
      required: [true, "Le rôle est obligatoire"],
      default: "electeur",
    },

    nationalId: {
      type: String,
      required: [true, "Le numéro d'identification est obligatoire"],
      unique: true,
      sparse: true, // Permet les valeurs null/undefined
      match: [/^[0-9]{8,15}$/, "Numéro d'identification invalide"],
    },

    prefectureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prefecture',
      required: [true, "La préfecture est obligatoire"],
    },

    avatarUrl: {
      type: String,
      default: null,
    },
  },

  { timestamps: true }
);

// 🔐 Hash password avant sauvegarde
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// 🔑 Méthode pour comparer mot de passe
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
