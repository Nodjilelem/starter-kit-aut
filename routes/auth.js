const express = require('express');
const router = express.Router(); // Création du routeur Express pour modulariser les routes

const bcrypt = require('bcryptjs'); // Pour le hashage sécurisé des mots de passe
const jwt = require('jsonwebtoken'); // Pour la génération de tokens JWT
const User = require('../models/User'); // Modèle Mongoose représentant les utilisateurs
require('dotenv').config(); // Chargement des variables d’environnement depuis le fichier .env


// Route POST /register — Inscription d’un nouvel utilisateur
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Vérification des champs requis
    if (!name || !email || !password) return res.status(400).json({ message: 'Champs manquants.' });

    // Vérification de l’unicité de l’email
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'Email déjà utilisé.' });

    // Génération du sel et hashage du mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    // Création et sauvegarde du nouvel utilisateur dans la base MongoDB
    user = new User({ name, email, password: hashed });
    await user.save();

    // Création du token JWT avec les infos utiles
    const payload = { id: user._id, email: user.email, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });

    // Réponse avec le token pour authentification côté client
    res.status(201).json({ message: 'Utilisateur créé.', token });

  } catch (err) {
    console.error(err); // Log de l’erreur côté serveur pour diagnostic
    res.status(500).json({ message: 'Erreur serveur.' }); // Réponse générique en cas d’échec
  }
});


// Route POST /login — Connexion d’un utilisateur existant
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Vérification des champs requis
    if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis.' });

    // Recherche de l’utilisateur par email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Identifiants invalides.' });

    // Comparaison du mot de passe avec le hash stocké
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Identifiants invalides.' });

    // Création du token JWT avec les infos utilisateur
    const payload = { id: user._id, email: user.email, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });

    // Réponse avec le token pour authentification côté client
    res.json({ message: 'Connexion réussie.', token });

  } catch (err) {
    console.error(err); // Log de l’erreur côté serveur
    res.status(500).json({ message: 'Erreur serveur.' }); // Réponse générique en cas d’échec
  }
});


// Exportation du routeur pour utilisation dans server.js
module.exports = router;
