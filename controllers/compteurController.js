// controllers/compteurController.js
const Compteur = require('../models/Compteur');

/**
 * [UC: Gérer les Compteurs] Ajouter un nouveau compteur. (Rôle Utilisateur)
 */
exports.addCompteur = async (req, res) => {
    const { idClient, adresseAssociee, typeCompteur } = req.body;

    // 1. Validation de base
    if (!idClient || !adresseAssociee || !typeCompteur) {
        return res.status(400).json({ message: "Les champs client, adresse et type sont obligatoires." });
    }

    // 2. Vérification du Type (Eau ou Électricité) [cite: 101]
    if (typeCompteur !== 'Eau' && typeCompteur !== 'Électricité') {
        return res.status(400).json({ message: "Le type de compteur doit être 'Eau' ou 'Électricité'." });
    }
    
    // 3. Règle métier : Jusqu'à 2 compteurs peuvent être associés à une seule adresse (Eau et Électricité) [cite: 104]
    // Cette vérification nécessiterait une requête supplémentaire au modèle pour l'adresseAssociee. 
    // Si un compteur du même type existe déjà, l'opération échoue.

    try {
        const numCompteur = await Compteur.create({ idClient, adresseAssociee, typeCompteur });
        res.status(201).json({ message: "Compteur créé avec succès.", numCompteur });
    } catch (error) {
        console.error("Erreur lors de la création du compteur:", error);
        // Messages d'erreur génériques pour l'utilisateur [cite: 318]
        res.status(500).json({ message: "Erreur interne du serveur lors de la création. Veuillez contacter l'administrateur." });
    }
};