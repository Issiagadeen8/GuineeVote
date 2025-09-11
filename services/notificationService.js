// services/notificationService.js
import { sendEmail } from "../utils/sendEmail.js";
import { sendSMS } from "../utils/sendSMS.js";

/**
 * Service de notification pour les confirmations de vote
 */
export class NotificationService {
  
  /**
   * Envoie une confirmation de vote par email et SMS
   * @param {Object} user - Utilisateur qui a voté
   * @param {Object} election - Élection concernée
   * @param {Object} candidate - Candidat choisi
   * @returns {Object} Statut des envois
   */
  static async sendVoteConfirmation(user, election, candidate) {
    const results = {
      emailSent: false,
      smsSent: false,
      errors: []
    };

    // Préparer les messages
    const emailMessage = this.generateEmailMessage(user, election, candidate);
    const smsMessage = this.generateSMSMessage(user, election, candidate);

    // Envoi email
    if (user.email) {
      try {
        results.emailSent = await sendEmail(
          user.email, 
          "✅ Confirmation de votre vote - Guinée Vote", 
          emailMessage
        );
      } catch (error) {
        results.errors.push(`Email: ${error.message}`);
      }
    }

    // Envoi SMS
    if (user.numeroTelephone) {
      try {
        results.smsSent = await sendSMS(user.numeroTelephone, smsMessage);
      } catch (error) {
        results.errors.push(`SMS: ${error.message}`);
      }
    }

    return results;
  }

  /**
   * Génère le message email de confirmation
   */
  static generateEmailMessage(user, election, candidate) {
    const date = new Date().toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return `Bonjour ${user.nomComplet},

Votre vote pour l'élection "${election.title}" a bien été enregistré.

📋 Détails de votre vote :
• Candidat choisi : ${candidate.nomComplet}
• Parti : ${candidate.parti}
• Date et heure : ${date}
• Élection : ${election.title}

✅ Votre participation démocratique a été prise en compte avec succès.

Merci de votre engagement citoyen !

---
Guinée Vote - Système de vote électronique
Pour toute question, contactez l'administration électorale.`;
  }

  /**
   * Génère le message SMS de confirmation
   */
  static generateSMSMessage(user, election, candidate) {
    return `Guinée Vote: Bonjour ${user.nomComplet}, votre vote pour ${candidate.nomComplet} (${candidate.parti}) dans l'élection "${election.title}" a été enregistré avec succès le ${new Date().toLocaleString('fr-FR')}. Merci de votre participation !`;
  }

  /**
   * Envoie une notification de rappel d'élection
   */
  static async sendElectionReminder(user, election) {
    const results = {
      emailSent: false,
      smsSent: false,
      errors: []
    };

    const emailMessage = `Bonjour ${user.nomComplet},

Rappel : L'élection "${election.title}" est en cours.

📅 Période de vote : du ${new Date(election.dateDebut).toLocaleDateString('fr-FR')} au ${new Date(election.dateFin).toLocaleDateString('fr-FR')}

N'oubliez pas d'exercer votre droit de vote !

Connectez-vous sur la plateforme Guinée Vote pour participer.

Cordialement,
L'équipe Guinée Vote`;

    const smsMessage = `Guinée Vote: Rappel - L'élection "${election.title}" est en cours. N'oubliez pas de voter ! Période : ${new Date(election.dateDebut).toLocaleDateString('fr-FR')} - ${new Date(election.dateFin).toLocaleDateString('fr-FR')}`;

    // Envoi email
    if (user.email) {
      try {
        results.emailSent = await sendEmail(
          user.email, 
          "🗳️ Rappel d'élection - Guinée Vote", 
          emailMessage
        );
      } catch (error) {
        results.errors.push(`Email: ${error.message}`);
      }
    }

    // Envoi SMS
    if (user.numeroTelephone) {
      try {
        results.smsSent = await sendSMS(user.numeroTelephone, smsMessage);
      } catch (error) {
        results.errors.push(`SMS: ${error.message}`);
      }
    }

    return results;
  }
}

export default NotificationService;