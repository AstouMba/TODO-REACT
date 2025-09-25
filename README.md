# Todo App - Application de Gestion de Tâches

Une application web moderne de gestion de tâches développée avec React, Vite et Tailwind CSS. Cette application offre une interface utilisateur intuitive pour créer, gérer et organiser vos tâches quotidiennes.

## 🚀 Fonctionnalités

### ✅ Gestion des Tâches
- **Création et modification** de tâches avec titre, description, image et message vocal
- **Affichage instantané** des nouvelles tâches en haut de la liste (sans refresh)
- **Enregistrement vocal** intégré pour ajouter des messages audio aux tâches
- **Marquage des tâches** comme terminées ou en cours
- **Suppression** des tâches
- **Recherche** en temps réel dans les tâches
- **Filtrage** par statut (Toutes, En cours, Terminées)
- **Pagination** pour une navigation fluide

### 🔐 Authentification
- **Connexion** sécurisée avec validation des identifiants
- **Inscription** de nouveaux utilisateurs
- **Gestion des sessions** avec token JWT
- **Déconnexion** sécurisée

### 📊 Fonctionnalités Avancées
- **Historique** des actions sur les tâches
- **Gestion des permissions** utilisateur
- **Upload d'images** pour les tâches
- **Interface responsive** adaptée à tous les appareils
- **Design moderne** avec Tailwind CSS
- **Hook personnalisé usePaginator** pour une gestion optimisée de la pagination et de la recherche

### 🎨 Interface Utilisateur
- Design moderne et épuré
- Animations fluides et transitions
- Icônes Lucide React pour une meilleure UX
- Thème rose/rose pour une apparence professionnelle
- Modals pour la création et l'affichage des détails

## 🛠️ Technologies Utilisées

### Frontend
- **React 19.1.1** - Bibliothèque JavaScript pour l'interface utilisateur
- **Vite 7.1.6** - Outil de build rapide et moderne
- **Tailwind CSS 3.4.17** - Framework CSS utilitaire
- **Lucide React 0.544.0** - Bibliothèque d'icônes

### Développement
- **ESLint** - Linting du code
- **PostCSS** - Traitement CSS
- **Autoprefixer** - Préfixes CSS automatiques

## 📁 Structure du Projet

```
todo-app/
├── public/
│   └── vite.svg
├── src/
│   ├── assets/
│   │   └── react.svg
│   ├── components/
│   │   ├── Header.jsx          # En-tête de l'application
│   │   ├── Login.jsx           # Formulaire de connexion
│   │   ├── Register.jsx        # Formulaire d'inscription
│   │   ├── Tasks.jsx           # Liste et gestion des tâches
│   │   ├── TaskFormModal.jsx   # Modal de création/modification
│   │   ├── TaskDetailModal.jsx # Modal de détails des tâches
│   │   ├── History.jsx         # Historique des actions
│   │   └── Permissions.jsx     # Gestion des permissions
│   ├── context/
│   │   └── AppContext.jsx      # Contexte React global
│   ├── hooks/
│   │   ├── useApp.js           # Hook personnalisé pour le contexte
│   │   └── useImage.js         # Hook pour la gestion des images
│   ├── utils/
│   │   ├── api.js              # Utilitaires API
│   │   ├── constants.js        # Constantes de l'application
│   │   └── paginationUtils.js  # Utilitaires de pagination
│   ├── App.jsx                 # Composant principal
│   ├── main.jsx                # Point d'entrée de l'application
│   ├── config.js               # Configuration de l'API
│   ├── index.css               # Styles globaux
│   └── App.css                 # Styles du composant App
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🚀 Installation et Démarrage

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn

### Installation

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd todo-app
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configuration de l'environnement**
   Créez un fichier `.env` à la racine du projet :
   ```env
   VITE_API_BASE_URL=http://localhost:3010
   ```

4. **Démarrer le serveur de développement**
   ```bash
   npm run dev
   ```

5. **Ouvrir l'application**
   L'application sera accessible à l'adresse : `http://localhost:5173`

### Scripts Disponibles

- `npm run dev` - Démarre le serveur de développement
- `npm run build` - Construit l'application pour la production
- `npm run preview` - Prévisualise la version de production
- `npm run lint` - Exécute ESLint pour vérifier le code

## 🔧 Configuration

### Configuration Vite
Le fichier `vite.config.js` configure :
- Plugin React pour Vite
- Proxy vers l'API backend (`/api` → `http://localhost:3010`)

### Configuration Tailwind CSS
Le fichier `tailwind.config.js` configure les couleurs personnalisées et les plugins utilisés.

## 🌐 API Backend

L'application communique avec un backend API via les endpoints suivants :

### Authentification
- `POST /api/auth/login` - Connexion utilisateur
- `POST /api/auth/register` - Inscription utilisateur

### Gestion des Tâches
- `GET /api/tasks` - Récupération des tâches (avec pagination et recherche)
- `POST /api/tasks` - Création d'une nouvelle tâche
- `PATCH /api/tasks/:id/markDone` - Marquer une tâche comme terminée
- `PATCH /api/tasks/:id/markUndone` - Marquer une tâche comme en cours
- `DELETE /api/tasks/:id` - Suppression d'une tâche

### 3. Navigation
- Onglets pour naviguer entre Tâches, Historique et Permissions
- Pagination optimisée avec le hook usePaginator
- Recherche en temps réel avec debounce intégrée

## 🎨 Personnalisation

### Couleurs
Le thème utilise principalement :
- Rose (`pink-500`, `pink-600`) pour les éléments principaux
- Gris pour les éléments secondaires
- Rouge pour les erreurs et suppressions

### Composants
Chaque composant est modulaire et peut être personnalisé indépendamment :
- `Header.jsx` - Barre de navigation
- `Tasks.jsx` - Gestionnaire principal des tâches
- Modals pour les interactions utilisateur

## 🔒 Sécurité

- Authentification JWT
- Validation des formulaires côté client
- Gestion sécurisée des tokens
- Headers d'autorisation pour les requêtes API

## 📱 Responsive Design

L'application est entièrement responsive et s'adapte à :
- Téléphones mobiles
- Tablettes
- Ordinateurs de bureau
- Grands écrans

## 🐛 Dépannage

### Erreur courante : "Cannot access 't' before initialization"
Cette erreur peut survenir lors du développement. Solutions :
1. Redémarrer le serveur de développement : `npm run dev`
2. Vider le cache du navigateur
3. Vérifier la console pour d'autres erreurs JavaScript

### Problèmes de connexion API
- Vérifier que le backend est démarré sur le port 3010
- Vérifier la configuration `VITE_API_BASE_URL`
- Vérifier les logs du backend pour les erreurs

## 🤝 Contribution

1. Fork le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👥 Auteurs

- **Développeur principal** - [Votre Nom]

## 🙏 Remerciements

- React Team pour la bibliothèque React
- Vite Team pour l'outil de build
- Tailwind CSS pour le framework CSS
- Lucide React pour les icônes

---

**Note** : Cette application nécessite un backend API pour fonctionner complètement. Assurez-vous que le serveur backend est démarré et configuré correctement.

### Paramètres de l'API
- **Authentification** : Header `Authorization: Bearer <token>`
- **Pagination** : `?page=1&limit=10`
- **Recherche** : `?search=terme`
- **Tri** : `?sortBy=description&order=asc`

## 🏗️ Architecture et Hooks Personnalisés

### Hook usePaginator
L'application utilise un hook personnalisé `usePaginator` qui centralise la logique de :
- **Pagination** : Gestion des pages et des limites
- **Recherche** : Intégration de la recherche avec la pagination
- **Actualisation** : Méthodes pour rafraîchir les données
- **Ajout d'éléments** : Fonction pour ajouter de nouvelles tâches en haut de la liste sans refresh

### 1. Authentification
- L'utilisateur doit se connecter ou s'inscrire
- Le token JWT est stocké dans le localStorage
- L'utilisateur est redirigé vers la page des tâches

### 2. Gestion des Tâches
- **Affichage** : Liste paginée des tâches avec recherche et filtres
- **Création** : Modal avec formulaire pour titre, description et image
- **Modification** : Même modal que la création avec les données pré-remplies
- **Actions** : Marquer comme terminé, modifier, supprimer, voir les détails
