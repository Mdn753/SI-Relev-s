// models/Utilisateur.js
const { pool } = require('../config/database');
const bcrypt = require('bcrypt');
const SALT_ROUNDS = 10;

// Génère un mot de passe temporaire complexe de 8 caractères minimum
function generateRandomPassword() {
    // Simule la génération complexe (Maj, Min, Chiffre, Symbole)
    const length = 8;
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

/**
 * Crée un nouvel utilisateur (méthode réservée au Superadmin).
 */
exports.create = async (email, role) => {
    const tempPassword = generateRandomPassword();
    const isFirstLogin = true; // Exigence : Changement obligatoire à la première connexion

    // 1. Hachage du mot de passe
    const hashedPassword = await bcrypt.hash(tempPassword, SALT_ROUNDS);

    const query = `
        INSERT INTO UTILISATEUR (email, motDePasse, role, estPremierLogin)
        VALUES (?, ?, ?, ?)
    `;

    await pool.query(query, [email, hashedPassword, role, isFirstLogin]);

    // 2. IMPORTANT: Dans une vraie application, on enverrait tempPassword par email ici.
    console.log(`[SIMULATION EMAIL] Nouveau compte créé pour ${email}. Mot de passe temporaire: ${tempPassword}`);
    
    return { email, role, tempPassword };
};

/**
 * Recherche un utilisateur par email.
 */
exports.findByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM UTILISATEUR WHERE email = ?', [email]);
    return rows[0];
};

/**
 * Met à jour le mot de passe de l'utilisateur.
 */
exports.updatePassword = async (idUtilisateur, newPassword) => {
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    const query = `
        UPDATE UTILISATEUR SET motDePasse = ?, estPremierLogin = FALSE 
        WHERE idUtilisateur = ?
    `;
    await pool.query(query, [hashedPassword, idUtilisateur]);
};