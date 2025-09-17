const jwt = require('jsonwebtoken'); // Importation du module JWT pour vérifier les tokens
require('dotenv').config(); // Chargement des variables d’environnement depuis le fichier .env

module.exports = function (req, res, next) {
  // Extraction du header d'autorisation (sensible à la casse selon certains clients)
  const authHeader = req.header('Authorization') || req.header('authorization');
  if (!authHeader) {
    // Aucun token fourni
    return res.status(401).json({ message: 'Accès refusé. Token manquant.' });
  }

  // Vérification du format "Bearer <token>"
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      message: 'Format du token invalide. Utiliser "Authorization: Bearer <token>"'
    });
  }

  // Extraction du token
  const token = parts[1];

  try {
    // Vérification du token avec la clé secrète
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ajout des infos décodées à la requête (ex: req.user.id, req.user.role, etc.)
    req.user = decoded;

    // Passage au middleware suivant
    next();
  } catch (err) {
    // Token invalide ou expiré
    return res.status(401).json({ message: 'Token invalide ou expiré.' });
  }
};
