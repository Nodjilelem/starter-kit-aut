require('dotenv').config(); // Charge les variables d’environnement depuis le fichier .env (ex: MONGO_URI, JWT_SECRET, PORT)

const express = require('express'); // Framework web minimaliste pour créer des APIs
const mongoose = require('mongoose'); // ODM pour interagir avec MongoDB
const bodyParser = require('body-parser'); // Middleware pour parser les corps de requêtes JSON

const authRoutes = require('./routes/auth'); // Routes d’authentification (register/login)
const authMiddleware = require('./middleware/auth'); // Middleware pour vérifier les tokens JWT

const app = express();
app.use(bodyParser.json()); // Permet à Express de comprendre les données JSON envoyées dans les requêtes POST

app.use('/api/auth', authRoutes); // Monte les routes d’authentification sous le préfixe /api/auth

// Route protégée accessible uniquement avec un token JWT valide
app.get('/api/protected', authMiddleware, (req, res) => {
  res.json({ message: 'Accès autorisé à la ressource protégée.', user: req.user }); // Réponse avec les infos utilisateur extraites du token
});

const PORT = process.env.PORT || 4000; // Port configurable via .env ou par défaut 4000

// Connexion à MongoDB avec les options recommandées
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('MongoDB connecté'); // Connexion réussie
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)); // Démarrage du serveur
  })
  .catch(err => {
    console.error('Erreur connexion MongoDB', err); // Gestion des erreurs de connexion
  });
