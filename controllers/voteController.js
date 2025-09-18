import mongoose from "mongoose";
import Vote from "../models/Vote.js";
import Election from "../models/Election.js";
import Utilisateurs from "../models/Utilisateurs.js";
import Candidate from "../models/Candidate.js";
import Prefecture from "../models/Prefecture.js";
import { sendEmail } from "../utils/sendEmail.js";
import { sendSMS } from "../utils/sendSMS.js";
import NotificationService from "../services/notificationService.js";

/**
 * ⚡ Enregistrer un vote
 */
export const createVote = async (req, res) => {
  try {
    const { candidateId, electionId, prefectureId } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: "Utilisateur non authentifié" });
    }

    // Vérifier que tous les champs sont fournis
    if (!candidateId || !electionId || !prefectureId) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires" });
    }

    // Vérifier l'élection
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: "Élection introuvable" });
    }
    if (election.status !== "en_cours") {
      return res.status(400).json({ message: "L'élection n'est pas en cours" });
    }

    // Vérifier si l'utilisateur a déjà voté
    const existingVote = await Vote.findOne({ userId, electionId });
    if (existingVote) {
      return res.status(400).json({ message: "Vous avez déjà voté dans cette élection." });
    }

    // Vérification anti-fraude : nombre de votes vs électeurs inscrits
    const prefecture = await Prefecture.findById(prefectureId);
    if (!prefecture) {
      return res.status(404).json({ message: "Préfecture introuvable" });
    }

    const votesActuels = await Vote.countDocuments({ 
      electionId: new mongoose.Types.ObjectId(electionId), 
      prefectureId: new mongoose.Types.ObjectId(prefectureId) 
    });

    if (votesActuels >= prefecture.nombreElecteurs) {
      return res.status(400).json({ 
        message: "FRAUDE DÉTECTÉE: Le nombre de votes dépasse le nombre d'électeurs inscrits dans cette préfecture",
        details: {
          prefecture: prefecture.name,
          electeursInscrits: prefecture.nombreElecteurs,
          votesActuels: votesActuels
        }
      });
    }

    // Enregistrer le vote
    const vote = await Vote.create({
      userId,
      candidateId,
      electionId,
      prefectureId
    });

    // Récupérer infos utilisateur et candidat
    const user = await Utilisateurs.findById(userId);
    const candidate = await Candidate.findById(candidateId).select("nomComplet parti");

    // Envoyer les notifications de confirmation
    const notificationResults = await NotificationService.sendVoteConfirmation(user, election, candidate);

    // Préparer la réponse avec les détails du candidat
    const candidateDetails = await Candidate.findById(candidateId).select("nomComplet parti photo");
    
    // Message de réponse avec statut des notifications
    let responseMessage = "Vote enregistré avec succès";
    const notifications = [];
    
    if (user.email) {
      notifications.push(notificationResults.emailSent ? "Email envoyé" : "Échec envoi email");
    }
    if (user.numeroTelephone) {
      notifications.push(notificationResults.smsSent ? "SMS envoyé" : "Échec envoi SMS");
    }
    
    if (notifications.length > 0) {
      responseMessage += ` (${notifications.join(", ")})`;
    }
    
    // Afficher les erreurs s'il y en a
    if (notificationResults.errors.length > 0) {
      console.warn("Erreurs de notification:", notificationResults.errors);
    }
    
    res.status(201).json({ 
      message: responseMessage,
      vote: {
        ...vote.toObject(),
        candidate: {
          ...candidateDetails.toObject(),
          photo: candidateDetails.photo ? `http://localhost:5000/uploads/${candidateDetails.photo}` : null
        }
      },
      notifications: {
        emailSent: user.email ? notificationResults.emailSent : null,
        smsSent: user.numeroTelephone ? notificationResults.smsSent : null,
        errors: notificationResults.errors
      },
      fraudCheck: {
        prefecture: prefecture.name,
        electeursInscrits: prefecture.nombreElecteurs,
        votesAvantEnregistrement: votesActuels,
        votesApresEnregistrement: votesActuels + 1,
        electionId: electionId
      }
    });

  } catch (error) {
    console.error("Erreur lors de l'enregistrement du vote:", error);

    // Gestion duplication (double vote)
    if (error.code === 11000) {
      return res.status(400).json({ message: "Vous avez déjà voté pour cette élection." });
    }

    // Gestion erreurs de validation Mongoose
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Erreur serveur" });
  }
};

/**
 * ⚡ Récupérer les votes d’un utilisateur
 */
export const getUserVotes = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: "Utilisateur non authentifié" });
    }

    const votes = await Vote.find({ userId })
      .populate({
        path: "candidateId",
        select: "nomComplet parti photo"
      })
      .populate({
        path: "electionId",
        select: "title description status dateDebut dateFin"
      })
      .populate({
        path: "prefectureId",
        select: "nom"
      })
      .sort({ dateVote: -1 });

    // Formater les données avec les URLs complètes des photos
    const formattedVotes = votes.map(vote => ({
      _id: vote._id,
      dateVote: vote.dateVote,
      candidate: {
        _id: vote.candidateId._id,
        nomComplet: vote.candidateId.nomComplet,
        parti: vote.candidateId.parti,
        photo: vote.candidateId.photo ? `http://localhost:5000/uploads/${vote.candidateId.photo}` : null
      },
      election: vote.electionId,
      prefecture: vote.prefectureId
    }));

    res.status(200).json({ votes: formattedVotes });
  } catch (err) {
    console.error("Erreur lors de la récupération des votes:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

/**
 * ⚡ Obtenir les résultats d’une élection
 */
/**
 * ⚡ Vérifier le statut de fraude par préfecture
 */
export const checkFraudStatus = async (req, res) => {
  try {
    const { electionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }

    const prefectures = await Prefecture.find();
    const fraudStatus = [];

    for (const prefecture of prefectures) {
      const votesCount = await Vote.countDocuments({
        electionId: new mongoose.Types.ObjectId(electionId),
        prefectureId: prefecture._id
      });

      const isFraud = votesCount > prefecture.nombreElecteurs;
      const tauxParticipation = prefecture.nombreElecteurs > 0 
        ? ((votesCount / prefecture.nombreElecteurs) * 100).toFixed(2)
        : 0;

      fraudStatus.push({
        prefecture: {
          _id: prefecture._id,
          name: prefecture.name,
          region: prefecture.region
        },
        electeursInscrits: prefecture.nombreElecteurs,
        votesEnregistres: votesCount,
        tauxParticipation: `${tauxParticipation}%`,
        fraudeDetectee: isFraud,
        excedent: isFraud ? votesCount - prefecture.nombreElecteurs : 0
      });
    }

    const totalFraudes = fraudStatus.filter(status => status.fraudeDetectee).length;

    res.status(200).json({
      electionId,
      totalPrefectures: prefectures.length,
      prefecturesAvecFraude: totalFraudes,
      fraudStatus: fraudStatus.sort((a, b) => b.votesEnregistres - a.votesEnregistres)
    });

  } catch (error) {
    console.error("Erreur lors de la vérification de fraude:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

export const getResults = async (req, res) => {
  try {
    const { electionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({ message: "ID d'élection invalide" });
    }

    const results = await Vote.aggregate([
      { $match: { electionId: new mongoose.Types.ObjectId(electionId) } },
      {
        $group: {
          _id: "$candidateId",
          votes: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "candidates",
          localField: "_id",
          foreignField: "_id",
          as: "candidate",
        },
      },
      { $unwind: "$candidate" },
      {
        $project: {
          candidateId: "$_id",
          candidateName: "$candidate.fullname",
          candidatePhoto: "$candidate.photo",
          party: "$candidate.party",
          votes: 1,
          _id: 0
        }
      },
      { $sort: { votes: -1 } }
    ]);

    const electionInfo = await Election.findById(electionId);

    res.status(200).json({ 
      electionId, 
      electionInfo, 
      results: results.map(result => ({
        ...result,
        candidatePhoto: result.candidatePhoto ? (result.candidatePhoto.startsWith('/uploads/') ? result.candidatePhoto : `/uploads/${result.candidatePhoto}`) : null
      }))
    });
  } catch (err) {
    console.error("Erreur lors de la récupération des résultats:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
