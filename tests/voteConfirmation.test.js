import { describe, it, expect, beforeEach, vi } from 'vitest';
import NotificationService from '../services/notificationService.js';

describe('Tests de confirmation de vote', () => {
  let mockUser, mockElection, mockCandidate;

  beforeEach(() => {
    // Données de test
    mockUser = {
      _id: '507f1f77bcf86cd799439011',
      nomComplet: 'Mamadou Diallo',
      email: 'mamadou.diallo@example.com',
      numeroTelephone: '+224622123456'
    };

    mockElection = {
      _id: '507f1f77bcf86cd799439012',
      title: 'Élection Présidentielle 2024',
      description: 'Élection présidentielle de la République de Guinée',
      dateDebut: new Date('2024-01-15'),
      dateFin: new Date('2024-01-16')
    };

    mockCandidate = {
      _id: '507f1f77bcf86cd799439013',
      nomComplet: 'Alpha Condé',
      parti: 'Rassemblement du Peuple de Guinée (RPG)'
    };
  });

  describe('Génération des messages de confirmation', () => {
    it('devrait générer un message email correct', () => {
      const emailMessage = NotificationService.generateEmailMessage(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      expect(emailMessage).toContain('Bonjour Mamadou Diallo');
      expect(emailMessage).toContain('Élection Présidentielle 2024');
      expect(emailMessage).toContain('Alpha Condé');
      expect(emailMessage).toContain('Rassemblement du Peuple de Guinée (RPG)');
      expect(emailMessage).toContain('✅ Votre participation démocratique');
      expect(emailMessage).toContain('Guinée Vote - Système de vote électronique');
    });

    it('devrait générer un message SMS correct', () => {
      const smsMessage = NotificationService.generateSMSMessage(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      expect(smsMessage).toContain('Guinée Vote:');
      expect(smsMessage).toContain('Mamadou Diallo');
      expect(smsMessage).toContain('Alpha Condé');
      expect(smsMessage).toContain('Rassemblement du Peuple de Guinée (RPG)');
      expect(smsMessage).toContain('Élection Présidentielle 2024');
      expect(smsMessage).toContain('enregistré avec succès');
    });

    it('devrait inclure la date dans les messages', () => {
      const emailMessage = NotificationService.generateEmailMessage(
        mockUser, 
        mockElection, 
        mockCandidate
      );
      const smsMessage = NotificationService.generateSMSMessage(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      // Vérifier que les messages contiennent une date
      expect(emailMessage).toMatch(/\d{1,2} \w+ \d{4}/); // Format: "15 janvier 2024"
      expect(smsMessage).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/); // Format: "15/01/2024"
    });
  });

  describe('Envoi des notifications de confirmation', () => {
    it('devrait envoyer email et SMS avec succès', async () => {
      // Mock des fonctions d'envoi
      vi.doMock('../utils/sendEmail.js', () => ({
        sendEmail: vi.fn().mockResolvedValue(true)
      }));
      
      vi.doMock('../utils/sendSMS.js', () => ({
        sendSMS: vi.fn().mockResolvedValue(true)
      }));

      const result = await NotificationService.sendVoteConfirmation(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      expect(result.emailSent).toBe(true);
      expect(result.smsSent).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('devrait gérer les erreurs d\'envoi email', async () => {
      vi.doMock('../utils/sendEmail.js', () => ({
        sendEmail: vi.fn().mockRejectedValue(new Error('Erreur SMTP'))
      }));
      
      vi.doMock('../utils/sendSMS.js', () => ({
        sendSMS: vi.fn().mockResolvedValue(true)
      }));

      const result = await NotificationService.sendVoteConfirmation(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      expect(result.emailSent).toBe(false);
      expect(result.smsSent).toBe(true);
      expect(result.errors).toContain('Email: Erreur SMTP');
    });

    it('devrait gérer les erreurs d\'envoi SMS', async () => {
      vi.doMock('../utils/sendEmail.js', () => ({
        sendEmail: vi.fn().mockResolvedValue(true)
      }));
      
      vi.doMock('../utils/sendSMS.js', () => ({
        sendSMS: vi.fn().mockRejectedValue(new Error('Erreur Twilio'))
      }));

      const result = await NotificationService.sendVoteConfirmation(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      expect(result.emailSent).toBe(true);
      expect(result.smsSent).toBe(false);
      expect(result.errors).toContain('SMS: Erreur Twilio');
    });

    it('ne devrait pas envoyer d\'email si pas d\'adresse email', async () => {
      const userSansEmail = { ...mockUser, email: null };

      const result = await NotificationService.sendVoteConfirmation(
        userSansEmail, 
        mockElection, 
        mockCandidate
      );

      expect(result.emailSent).toBe(false);
      expect(result.errors).toHaveLength(0);
    });

    it('ne devrait pas envoyer de SMS si pas de numéro', async () => {
      const userSansTel = { ...mockUser, numeroTelephone: null };

      const result = await NotificationService.sendVoteConfirmation(
        userSansTel, 
        mockElection, 
        mockCandidate
      );

      expect(result.smsSent).toBe(false);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Contenu des messages', () => {
    it('devrait personnaliser le message avec les bonnes informations', () => {
      const emailMessage = NotificationService.generateEmailMessage(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      // Vérifier la structure du message
      expect(emailMessage).toContain('📋 Détails de votre vote :');
      expect(emailMessage).toContain('• Candidat choisi :');
      expect(emailMessage).toContain('• Parti :');
      expect(emailMessage).toContain('• Date et heure :');
      expect(emailMessage).toContain('• Élection :');
    });

    it('devrait respecter la limite de caractères pour SMS', () => {
      const smsMessage = NotificationService.generateSMSMessage(
        mockUser, 
        mockElection, 
        mockCandidate
      );

      // SMS standard: 160 caractères, mais on accepte jusqu'à 320 pour les SMS longs
      expect(smsMessage.length).toBeLessThan(320);
    });

    it('devrait échapper les caractères spéciaux dans les noms', () => {
      const userAvecCaracteresSpeciaux = {
        ...mockUser,
        nomComplet: 'Jean-Pierre O\'Connor'
      };

      const candidatAvecCaracteresSpeciaux = {
        ...mockCandidate,
        nomComplet: 'Marie-Claire N\'Diaye',
        parti: 'Parti de l\'Unité & Progrès'
      };

      const emailMessage = NotificationService.generateEmailMessage(
        userAvecCaracteresSpeciaux, 
        mockElection, 
        candidatAvecCaracteresSpeciaux
      );

      expect(emailMessage).toContain('Jean-Pierre O\'Connor');
      expect(emailMessage).toContain('Marie-Claire N\'Diaye');
      expect(emailMessage).toContain('Parti de l\'Unité & Progrès');
    });
  });
});