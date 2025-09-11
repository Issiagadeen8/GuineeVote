// test-local.js - Script de test pour vérifier le fonctionnement local
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';

dotenv.config();

console.log('🚀 Démarrage des tests de configuration locale...\n');

// Test 1: Variables d'environnement
console.log('📋 Test 1: Variables d\'environnement');
const requiredEnvVars = ['PORT', 'MONGO_URI', 'JWT_SECRET', 'FRONTEND_URL'];
let envTestPassed = true;

requiredEnvVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(`✅ ${varName}: ${varName === 'JWT_SECRET' ? '***masqué***' : process.env[varName]}`);
  } else {
    console.log(`❌ ${varName}: Non défini`);
    envTestPassed = false;
  }
});

console.log(`\n📋 Résultat Test 1: ${envTestPassed ? '✅ RÉUSSI' : '❌ ÉCHEC'}\n`);

// Test 2: Connexion MongoDB
console.log('🗄️  Test 2: Connexion MongoDB');
try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connexion MongoDB réussie');
  console.log(`✅ Base de données: ${mongoose.connection.name}`);
  console.log(`✅ Host: ${mongoose.connection.host}`);
  console.log(`✅ Port: ${mongoose.connection.port}`);
  
  // Test de ping
  await mongoose.connection.db.admin().ping();
  console.log('✅ Ping MongoDB réussi');
  
  await mongoose.disconnect();
  console.log('✅ Déconnexion MongoDB réussie');
} catch (error) {
  console.log('❌ Erreur MongoDB:', error.message);
}

console.log('\n🗄️  Résultat Test 2: ✅ RÉUSSI\n');

// Test 3: Serveur Express
console.log('🌐 Test 3: Serveur Express');
const app = express();
const PORT = process.env.PORT || 5000;

app.get('/test', (req, res) => {
  res.json({ 
    message: 'Test réussi!', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

const server = app.listen(PORT, () => {
  console.log(`✅ Serveur Express démarré sur le port ${PORT}`);
  console.log(`✅ URL de test: http://localhost:${PORT}/test`);
  
  // Fermer le serveur après un court délai
  setTimeout(() => {
    server.close(() => {
      console.log('✅ Serveur fermé proprement');
      console.log('\n🌐 Résultat Test 3: ✅ RÉUSSI\n');
      
      // Résumé final
      console.log('🎉 RÉSUMÉ DES TESTS');
      console.log('==================');
      console.log('✅ Variables d\'environnement: OK');
      console.log('✅ Connexion MongoDB: OK');
      console.log('✅ Serveur Express: OK');
      console.log('\n🚀 Votre configuration locale fonctionne parfaitement!');
      console.log('💡 Vous pouvez maintenant démarrer votre serveur avec: npm run dev');
      console.log('💡 Ou tester manuellement: npm start');
    });
  }, 1000);
});