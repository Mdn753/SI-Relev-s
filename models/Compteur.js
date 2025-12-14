// models/Compteur.js
const { pool } = require('../config/database');

// Fonction utilitaire pour formater l'ID sur 9 chiffres avec des zéros
function formatCompteurId(id) {
    return String(id).padStart(9, '0');
}

/**
 * Génère un nouvel identifiant de compteur séquentiel.
 * @returns {string} L'identifiant formaté (Ex: 000000001).
 */
async function generateNewId() {
    // Dans une application réelle, ceci nécessiterait une gestion transactionnelle stricte.
    const [rows] = await pool.query('SELECT MAX(idCompteur) as maxId FROM COMPTEUR');
    const maxId = rows[0].maxId || 0;
    // On suppose que idCompteur est un entier auto-incrémenté ou géré séquentiellement
    return formatCompteurId(maxId + 1); 
}

/**
 * Crée un nouveau compteur en base de données.
 * @param {object} data - { idClient, adresseAssociee, typeCompteur }
 */
exports.create = async (data) => {
    // Génération automatique de l'identifiant du compteur [cite: 230]
    const numCompteur = await generateNewId(); 
    const indexInitial = 0; // Index de relevé : 0 à la création [cite: 103]

    const query = `
        INSERT INTO COMPTEUR (numCompteur, idClient, adresseAssociee, typeCompteur, indexInitial)
        VALUES (?, ?, ?, ?, ?)
    `;

    // numCompteur sert à la fois d'identifiant métier unique et de valeur PK/séquentielle interne
    await pool.query(query, [numCompteur, data.idClient, data.adresseAssociee, data.typeCompteur, indexInitial]);
    return numCompteur;
};

// Export de la fonction utilitaire pour les tests unitaires
exports.formatCompteurId = formatCompteurId;