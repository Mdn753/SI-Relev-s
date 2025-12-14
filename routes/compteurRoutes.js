// routes/compteurRoutes.js
const express = require('express');
const router = express.Router();
const compteurController = require('../controllers/compteurController');
const authMiddleware = require('../middlewares/authMiddleware'); 

// POST /api/v1/compteurs
// Nécessite l'authentification ET le rôle 'Utilisateur'
router.post('/', 
    authMiddleware.verifyToken, 
    authMiddleware.checkRole('Utilisateur'), 
    compteurController.addCompteur
);

module.exports = router;