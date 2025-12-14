// server.js
const express = require('express');
const dotenv = require('dotenv');
const db = require('./config/database');
const compteurRoutes = require('./routes/compteurRoutes');
const authRoutes = require('./routes/authRoutes');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware pour parser le JSON
app.use(express.json());

// Tentative de connexion à la base de données
db.connect()
  .then(() => console.log('Connexion MySQL réussie.'))
  .catch(err => {
    console.error('Erreur de connexion MySQL:', err);
    process.exit(1); // Arrête l'application si la DB n'est pas connectée
  });

// Routes de l'API
app.use('/api/v1/auth', authRoutes); // Routes d'authentification
app.use('/api/v1/compteurs', compteurRoutes); // Routes de gestion des compteurs

// Gestion des erreurs génériques
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send({ message: "Erreur interne du serveur." });
});

app.listen(PORT, () => {
  console.log(`Serveur SI Relevés démarré sur le port ${PORT}`);
});