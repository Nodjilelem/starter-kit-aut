const mongoose = require('mongoose'); // Importation de Mongoose pour interagir avec MongoDB

// Définition du schéma utilisateur
const UserSchema = new mongoose.Schema({
  // Nom de l'utilisateur : chaîne de caractères, obligatoire, espaces supprimés
  name: { type: String, required: true, trim: true },

  // Email : chaîne obligatoire, unique, convertie en minuscule, espaces supprimés
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },

  //  Mot de passe : chaîne obligatoire (à hasher avant sauvegarde)
  password: { type: String, required: true },

  //  Date de création : ajoutée automatiquement à la création du document
  createdAt: { type: Date, default: Date.now }
});

// Exportation du modèle 'User' basé sur le schéma défini
module.exports = mongoose.model('User', UserSchema);
