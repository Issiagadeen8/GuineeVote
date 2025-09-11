// utils/sendSMS.js
import twilio from "twilio";

let client;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// Fonction pour formater le numéro de téléphone
const formatPhoneNumber = (phoneNumber) => {
  // Supprimer tous les espaces et caractères spéciaux
  let formatted = phoneNumber.replace(/[^+0-9]/g, '');
  
  // Si le numéro commence par 6 (Guinée), ajouter +224
  if (formatted.startsWith('6') && formatted.length === 9) {
    formatted = '+224' + formatted;
  }
  // Si le numéro commence par 224, ajouter +
  else if (formatted.startsWith('224') && formatted.length === 12) {
    formatted = '+' + formatted;
  }
  // Si pas de code pays, ajouter +224 (Guinée par défaut)
  else if (!formatted.startsWith('+') && formatted.length === 9) {
    formatted = '+224' + formatted;
  }
  
  return formatted;
};

export const sendSMS = async (to, message) => {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
    console.warn("Configuration Twilio manquante");
    return false;
  }

  if (!client) {
    console.warn("Client Twilio non initialisé");
    return false;
  }

  try {
    const formattedNumber = formatPhoneNumber(to);
    
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedNumber,
    });
    
    console.log(`SMS envoyé avec succès à ${formattedNumber}, SID: ${result.sid}`);
    return true;
  } catch (error) {
    console.error(`Erreur envoi SMS à ${to}:`, error.message);
    return false;
  }
};
