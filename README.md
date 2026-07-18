# Marine Manager — PMMS

**PETROBIG Maritime Management System**

Plateforme de gestion maritime pour les opérations de bunkering Truck-to-Ship.

## Architecture

```
marine-manager/
├── prisma/          # Schéma BDD & migrations
├── src/
│   ├── app/         # Next.js App Router
│   │   ├── (auth)/         # Pages d'authentification
│   │   ├── (master)/       # Master Edition (administration)
│   │   ├── (client)/       # Client Edition (portail client)
│   │   └── api/            # API REST
│   ├── components/  # Composants React réutilisables
│   ├── lib/         # Utilitaires (auth, db, validations)
│   ├── stores/      # Zustand stores
│   ├── types/       # Types TypeScript
│   └── styles/      # Styles globaux
```

## Modules

### Master Edition
- Dashboard global
- Gestion de flotte (navires)
- Gestion des opérations (cycle 17 phases)
- Gestion d'équipage
- Gestion clients
- Finance & facturation
- Rapports
- Administration
- Paramètres

### Client Edition
- Dashboard client
- Visualisation des navires
- Équipage
- Certificats
- Documents
- Rapports
- Maintenance
- Notifications
- Profil & paramètres

## Prérequis

- Node.js 18+
- PostgreSQL 15+
- npm

## Installation

```bash
# 1. Installer les dépendances
npm install

# 2. Copier et configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos informations de connexion PostgreSQL

# 3. Générer le client Prisma
npx prisma generate

# 4. Appliquer les migrations
npx prisma migrate dev --name init

# 5. Créer les données de démonstration
npx tsx prisma/seed.ts

# 6. Lancer le serveur de développement
npm run dev
```

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| SUPER_ADMIN | superadmin@petrobig.ma | Admin123! |
| ADMIN | admin@petrobig.ma | Admin123! |
| MANAGER | manager@petrobig.ma | Admin123! |
| CLIENT | client@petrobig.ma | Admin123! |

## Commandes

```bash
npm run dev          # Développement
npm run build        # Build production
npm run lint         # ESLint
npm run typecheck    # Vérification TypeScript
npm run db:studio    # Prisma Studio
npm run test         # Tests unitaires
npm run test:e2e     # Tests E2E
```

## Déploiement (Vercel)

```bash
# 1. Installer Vercel CLI
npm i -g vercel

# 2. Déployer
vercel

# 3. Configurer les variables d'environnement dans le dashboard Vercel
```

Variables d'environnement requises :
- `DATABASE_URL` — URL de connexion PostgreSQL
- `JWT_SECRET` — Clé secrète JWT (32+ caractères)
- `NEXT_PUBLIC_APP_URL` — URL publique de l'application
