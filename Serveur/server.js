// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares de base
app.use(cors());                 // Autorise toutes les origines (à restreindre plus tard)
app.use(express.json());         // Permet de lire req.body en JSON

// Route de test
app.get('/api/ping', (req, res) => {
  res.json({ message: 'Serveur TaskFlow operationnel' });
});

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connecté à MongoDB'))
  .catch(err => console.error('❌ Erreur MongoDB :', err));

// Démarrer le serveur
const PORT = process.env.PORT || 5000;
const taskRoutes = require('./routes/taskRoutes');
app.use('/api/tasks', taskRoutes);
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});