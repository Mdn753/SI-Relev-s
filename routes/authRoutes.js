// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Route pour la connexion (sans authentification préalable)
router.post('/login', authController.login);

// Route pour la création d'utilisateur (réservée au Superadmin)
router.post('/register', 
    authMiddleware.verifyToken, 
    authMiddleware.checkRole('Superadmin'), 
    authController.registerUser
);

// Route pour le changement de mot de passe (nécessite d'être authentifié)
router.post('/change-password', 
    authMiddleware.verifyToken, 
    authController.changePassword
);

module.exports = router;