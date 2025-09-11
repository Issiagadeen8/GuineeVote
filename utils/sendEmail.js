// utils/sendEmail.js
import nodemailer from "nodemailer";

export const sendEmail = async (to, subject, text) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("Configuration email manquante");
    return false;
  }

  try {
    const transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Guinée Vote" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5530;">🗳️ Guinée Vote</h2>
          <p style="font-size: 16px; line-height: 1.5;">${text}</p>
          <hr style="margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">Merci de votre participation démocratique.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email envoyé avec succès à ${to}`);
    return true;
  } catch (error) {
    console.error(`Erreur envoi email à ${to}:`, error.message);
    return false;
  }
};