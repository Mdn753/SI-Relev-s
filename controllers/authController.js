// controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const Utilisateur = require('../models/Utilisateur');

/**
 * [UC: S'authentifier] Connexion au Backoffice.
 */
exports.login = async (req, res) => {
    const { email, motDePasse } = req.body;

    // 1. Recherche de l'utilisateur
    const user = await Utilisateur.findByEmail(email);
    if (!user) {
        return res.status(401).json({ message: "Identifiants invalides (email)." });
    }

    // 2. Vérification du mot de passe (crypté)
    const match = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!match) {
        return res.status(401).json({ message: "Identifiants invalides (mot de passe)." });
    }

    // 3. Génération du Token JWT (Expiration 30 minutes)
    const token = jwt.sign(
        { id: user.idUtilisateur, role: user.role, estPremierLogin: user.estPremierLogin },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRATION || '30m' }
    );

    res.json({
        token,
        userId: user.idUtilisateur,
        role: user.role,
        estPremierLogin: user.estPremierLogin
    });
};

/**
 * [UC: Gérer les Utilisateurs] Création d'un nouvel utilisateur par Superadmin.
 */
exports.registerUser = async (req, res) => {
    // Le checkRole dans la route garantit que seul le Superadmin y accède
    const { email, role } = req.body;

    if (!email || (role !== 'Utilisateur' && role !== 'Superadmin')) {
        return res.status(400).json({ message: "Email et rôle valide ('Utilisateur' ou 'Superadmin') sont requis." });
    }

    try {
        const newUser = await Utilisateur.create(email, role);
        res.status(201).json({ 
            message: "Utilisateur créé avec succès. Mot de passe temporaire généré (Vérifiez la console pour la simulation d'email).",
            email: newUser.email,
            role: newUser.role
        });
    } catch (error) {
        // Gérer les erreurs de doublon (email déjà utilisé)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Un utilisateur avec cet email existe déjà." });
        }
        console.error("Erreur lors de la création de l'utilisateur:", error);
        res.status(500).json({ message: "Erreur interne du serveur." });
    }
};

/**
 * [UC: Changer/Réinitialiser Mot de Passe] Changement obligatoire ou volontaire.
 */
exports.changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id; // ID récupéré du token JWT (via verifyToken)

    // 1. Règles de complexité du mot de passe (à implémenter)
    if (newPassword.length < 8) {
        return res.status(400).json({ message: "Le nouveau mot de passe doit contenir au moins 8 caractères." });
    }
    
    const user = await Utilisateur.findByUserId(userId);
    if (!user) {
         return res.status(404).json({ message: "Utilisateur non trouvé." });
    }
    
    // 2. Si ce n'est pas le premier login, vérifier l'ancien mot de passe
    if (!user.estPremierLogin) {
        const match = await bcrypt.compare(oldPassword, user.motDePasse);
        if (!match) {
            return res.status(401).json({ message: "Ancien mot de passe incorrect." });
        }
    }
    // Si c'est le premier login, on ne vérifie pas l'ancien (il est temporaire), mais on force le changement.

    // 3. Mise à jour du mot de passe
    try {
        await Utilisateur.updatePassword(userId, newPassword);
        res.json({ message: "Mot de passe mis à jour avec succès. Vous n'avez plus besoin de le changer à la prochaine connexion." });
    } catch (error) {
        console.error("Erreur lors du changement de mot de passe:", error);
        res.status(500).json({ message: "Erreur interne." });
    }
};