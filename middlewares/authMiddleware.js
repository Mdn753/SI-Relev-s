// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

/**
 * Vérifie la validité du token JWT dans l'en-tête Authorization.
 */
exports.verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Accès refusé. Token non fourni ou mal formaté." });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Ajoute les informations utilisateur (id, role) à la requête
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: "Session expirée. Veuillez vous reconnecter." });
        }
        return res.status(401).json({ message: "Token invalide." });
    }
};

/**
 * Vérifie si l'utilisateur possède le rôle requis.
 * @param {string} requiredRole - Le rôle nécessaire ('Superadmin' ou 'Utilisateur').
 */
exports.checkRole = (requiredRole) => (req, res, next) => {
    // req.user contient le rôle grâce à verifyToken
    if (req.user && req.user.role === requiredRole) {
        next();
    } else {
        return res.status(403).json({ message: `Accès interdit. Rôle '${requiredRole}' requis.` });
    }
};