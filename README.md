# Champagne Manager

Solution complète de gestion de champagne comprenant :

- **Backend** Express.js + TypeScript + TypeORM + MySQL
- **Frontend** Vue 3 + Vite + Pinia + Element Plus

## Prérequis

- Node.js 18+
- MySQL 8+

## Configuration Backend

```bash
cd backend
npm install
cp env.example .env
```

Remplissez `.env` avec :

```
DATABASE_URL="mysql://user:password@localhost:3306/champagne"
JWT_SECRET="change-me"
PDF_LOGO_PATH="uploads/logo.png"    # optionnel
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="admin1234"
TYPEORM_SYNCHRONIZE=true            # à désactiver en production
TYPEORM_LOGGING=false
```

Lancez l’API :

```bash
npm run dev
```

Optionnel : créer l’utilisateur administrateur par défaut

```bash
npm run seed
```

L’API expose :

- `POST /api/auth/login`
- `POST /api/auth/register` (admin uniquement)
- `CRUD /api/stock`
- `POST /api/stock/:id/movements`
- `GET/POST /api/imports`
- `GET/POST /api/sales`, téléchargement facture `GET /api/sales/:id/invoice`, export CSV `GET /api/sales/export/csv`
- `GET /api/reports/overview`

## Configuration Frontend

```bash
cd frontend
npm install
```

Créez un fichier `.env` :

```
VITE_API_URL="http://localhost:4000/api"
```

Démarrez l’interface :

```bash
npm run dev
```

## Déploiement avec Docker

Assurez-vous d’avoir Docker & Docker Compose installés, puis lancez :

```bash
docker-compose up --build
```

Par défaut :

- MySQL écoute sur `localhost:3306` (user `root`, mot de passe `root`, base `champagne`)
- L’API est disponible sur `http://localhost:4000`
- Le frontend (Nginx) est servi sur `http://localhost:5173`

Vous pouvez personnaliser les variables d’environnement en créant un fichier `.env` à la racine du projet :

```
DATABASE_URL=mysql://root:root@db:3306/champagne
JWT_SECRET=super-secret-key
PDF_LOGO_PATH=uploads/logo.png
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=admin1234
VITE_API_URL=http://backend:4000/api
PORT=4000
TYPEORM_SYNCHRONIZE=true
TYPEORM_LOGGING=false
```

> Placez votre logo dans `backend/uploads` avant de lancer la pile Docker pour qu’il soit inclus dans les factures.

## Fonctionnalités Principales

- Authentification JWT, rôles admin/employé
- Gestion du stock, mouvements, importations (mise à jour automatique)
- Répertoire des fournisseurs (lié aux lots d'importation)
- Répertoire des clients (sélection rapide lors de la création d'une vente)
- Ventes, génération de factures PDF, export CSV
- Tableau de bord et reporting (ventes mensuelles, marges, valeur stock)
- Upload de logo (`backend/uploads`) utilisé dans les factures PDF
- Montants affichés en FCFA (XOF) côté API, PDF et interface

## Scripts Utiles

Backend :

- `npm run dev` : serveur en mode développement
- `npm run build` / `npm start`
- `npm run seed`

Frontend :

- `npm run dev`
- `npm run build`
- `npm run preview`

## Tests et Lint

Les commandes TypeScript (`npm run build`) valident la compilation. Ajoutez vos propres suites de tests si nécessaire.

