# GymPulse — SaaS de Gestion de Salle de Sport & Fitness Center

<p align="center">
  <img src="src/images/logo.jpg" alt="GymPulse Logo" width="120" style="border-radius: 20px; box-shadow: 0 8px 30px rgba(16,185,129,0.25);" />
</p>

<p align="center">
  <strong>Solution SaaS moderne et tout-en-un pour la gestion complète de clubs de fitness, box de crossfit et salles de sport.</strong><br>
  <em>Suivi des membres, analyse comportementale (Churn Risk), abonnements dynamiques, planning de cours, pointage d'accès par QR Code et facturation PDF automatisée.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Vitest-Unit_Tests-729B1B?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
</p>

---

## Démo

![Tableau de bord, membres, planning, paiements et présences](docs/demo/demo.gif)

Enregistrée en mode démo, avec des données fictives.

## À propos du projet

**GymPulse** est une application web conçue pour répondre aux défis quotidiens des gestionnaires de complexes sportifs : réduction de l'attrition des adhérents (*churn*), simplification de l'accueil, automatisation de la facturation et visibilité financière en temps réel.

Développée avec une architecture moderne axée sur la réactivité, l'application combine **React 18**, **TypeScript**, **Supabase (PostgreSQL + Auth + RLS)** et **TanStack React Query**, le tout servi dans une interface épurée avec prise en charge complète du **Dark / Light mode**.

---

## Fonctionnalités Clés

### 1. Tableau de bord exécutif & KPIs en temps réel
- **Indicateurs clés** : Nombre total de membres, abonnements actifs, chiffre d'affaires mensuel (en Dinars Algériens - DA), affluence du jour.
- **Graphiques analytiques interactifs (Recharts)** :
  - Évolution des revenus sur les 6 derniers mois (AreaChart avec gradients).
  - Courbe de croissance et acquisition de nouveaux membres (BarChart).
- **Centre d'alertes instantanées** : Signalement des abonnements arrivant à expiration sous 5 jours ou arrivés à échéance.
- **Bouton d'amorçage rapide (Demo Seeder)** : Permet d'injecter des données de démonstration réalistes en 1 clic pour tester l'application immédiatement.

### 2. Gestion 360° des Membres & Export
- **CRUD complet** : Fiches membres détaillées avec coordonnées, objectif sportif (*Prise de masse, Perte de poids, etc.*), coach attitré et date d'inscription.
- **Exports multi-formats** :
  - **Export PDF stylisé** : Génération de tableaux paginés aux couleurs de la marque avec `jspdf` et `jspdf-autotable`.
  - **Export Excel (.xlsx)** : Téléchargement instantané des listes filtrées avec `xlsx`.
- **Filtres combinés** : Recherche en direct par nom/email, filtrage par statut d'abonnement (*Actif, Expire bientôt, Expiré*) et par coach.

### 3. Analyse Comportementale & Prédiction du Churn (*Member Insights*)
- Algorithme propriétaire calculant en continu :
  - **Score de constance (/100)** basé sur la fréquence de visite mensuelle.
  - **Tendance d'entraînement** (*increasing*, *decreasing*, *stable*).
  - **Niveau de risque d'abandon** : Évaluation automatique (*Faible*, *Modéré*, *Élevé / Risque d'abandon* ) pour permettre des actions de rétention ciblées.

### 4. Abonnements & Formules Flexibles
- Prise en charge de 4 formules préconfigurées : **Mensuel (4 000 DA)**, **Trimestriel (10 000 DA)**, **Semestriel (18 000 DA)** et **Annuel (30 000 DA)**.
- Gestion hybride : **accès illimité** ou **carnet de séances fixes** avec jauge de progression.
- Modal d'attribution et de renouvellement rapide avec calcul automatique des dates d'échéance et génération synchronisée de l'écriture comptable.

### 5. Planning Dynamique des Cours Collectifs
- Organisation sur 7 jours de la semaine (*Lundi au Dimanche*).
- Catégorisation visuelle : *Force, Cardio, Bien-être, Combat, Danse, Renforcement*.
- **Jauge de saturation en temps réel** : Indique le nombre de places restantes et bloque automatiquement les surréservations.
- Modal d'inscription rapide d'un membre à une séance et création de nouveaux cours personnalisés.

### 6. Pointage d'Entrée & Simulation QR Code
- Pointage des arrivées avec horodatage automatique (*date, check-in, check-out*).
- **Simulateur de scan QR Code** : Contrôle instantané de la validité de l'abonnement et du solde de séances avant d'autoriser l'accès.
- Calendrier interactif mensuel par membre avec navigation précédente/suivante montrant les jours de présence.

### 7. Facturation & Reçus Officiels PDF
- Enregistrement des paiements (Espèces / Carte bancaire).
- **Moteur de factures imprimables haute fidélité** :
  - Logo GymPulse et coordonnées de l'établissement.
  - Numérotation unique de reçu (`#GP-XXXXXX`).
  - Filigrane de sécurité et tampon vert **"PAYÉ"**.
  - Détail des prestations, sous-total, TVA et mentions légales.

### 8. Suivi de l'Évolution Corporelle
- Graphique d'évolution du poids corporel (kg) au fil des semaines.
- Possibilité pour le coach ou le membre d'enregistrer de nouvelles pesées datées.

### 9. Design System & Thème Sombre/Clair
- Interface soignée propulsée par **TailwindCSS**, **shadcn/ui** et **next-themes**.
- Animations fluides au scroll et à la navigation avec **Framer Motion**.
- Bascule fluide entre Mode Sombre et Mode Clair accessible depuis l'en-tête et la barre latérale.

---

## Stack Technique & Architecture

| Couche | Technologies |
| :--- | :--- |
| **Frontend Framework** | [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/) |
| **Langage** | [TypeScript 5](https://www.typescriptlang.org/) (Strict Mode) |
| **Styling & UI** | [Tailwind CSS 3](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) |
| **Animations** | [Framer Motion 12](https://www.framer.com/motion/) |
| **State & Caching** | [TanStack React Query v5](https://tanstack.com/query) |
| **Base de données & Auth** | [Supabase](https://supabase.com/) (PostgreSQL 15, Auth, Row Level Security) |
| **Graphiques** | [Recharts](https://recharts.org/) |
| **Export & Documents** | [jsPDF](https://github.com/parallax/jsPDF), [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable), [SheetJS XLSX](https://sheetjs.com/) |
| **Tests Unitaires** | [Vitest 3](https://vitest.dev/) + Testing Library |

---

## Modèle de Données (Database Schema)

```mermaid
erDiagram
    TRAINERS ||--o{ MEMBERS : "supervise"
    MEMBERS ||--o{ SUBSCRIPTIONS : "détient"
    MEMBERS ||--o{ ATTENDANCE : "enregistre"
    MEMBERS ||--o{ PAYMENTS : "règle"
    MEMBERS ||--o{ WEIGHT_HISTORY : "suit"

    TRAINERS {
        uuid id PK
        string name
        string specialization
        string phone
        string email
        timestamp created_at
    }

    MEMBERS {
        uuid id PK
        string name
        int age
        string phone
        string email
        user_gender gender
        string fitness_goal
        date join_date
        uuid trainer_id FK
    }

    SUBSCRIPTIONS {
        uuid id PK
        uuid member_id FK
        subscription_plan plan
        date start_date
        date end_date
        int total_sessions
        int used_sessions
        subscription_status status
        numeric price
    }

    ATTENDANCE {
        uuid id PK
        uuid member_id FK
        date date
        time check_in
        time check_out
    }

    PAYMENTS {
        uuid id PK
        uuid member_id FK
        date date
        numeric amount
        payment_method method
        string description
    }

    WEIGHT_HISTORY {
        uuid id PK
        uuid member_id FK
        date date
        numeric weight
    }

    NOTIFICATIONS {
        uuid id PK
        notification_type type
        string message
        date date
        boolean read
    }
```

---

## Installation & Démarrage Local

### Prérequis
- [Node.js](https://nodejs.org/) (v18.0.0 ou supérieur)
- [npm](https://www.npmjs.com/) ou [pnpm](https://pnpm.io/)
- Un projet [Supabase](https://supabase.com) (gratuit)

### 1. Cloner le dépôt
```bash
git clone https://github.com/votre-compte/GymPulse.git
cd GymPulse
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Mode Démo Interactive (Zéro configuration) & Déploiement

L'application fonctionne **immédiatement sans backend obligatoire** grâce au **Mode Démo autonome** (`localStorage`), idéal pour un portfolio / CV déployé sur **Vercel** ou **Netlify** :

- Sur l'écran de connexion, cliquez sur **"Accéder à la Démo Interactive (1 clic)"** pour entrer instantanément avec un jeu complet de membres, coachs, abonnements, paiements, présences et graphiques.
- Astuce recruteur : ajouter `?demo=true` à l'URL (`https://votre-site.vercel.app/?demo=true`) connecte directement sur le Tableau de bord.
- Toutes les actions CRUD (ajout/modification/suppression, pointage QR, factures PDF, changement de profil) fonctionnent en direct et peuvent être réinitialisées en 1 clic depuis l'en-tête ou le profil.
- Les fichiers [`vercel.json`](vercel.json) et [`public/_redirects`](public/_redirects) sont déjà inclus pour un déploiement SPA sans erreur 404.

### 4. Configurer Supabase *(Optionnel — pour la persistance PostgreSQL)*
Si vous souhaitez connecter votre propre base PostgreSQL Supabase, créez un fichier `.env` à partir de [`.env.example`](.env.example) :
```env
VITE_SUPABASE_URL="https://votre-projet.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="votre_cle_publique_anon"
```

Puis dans l'interface Supabase (**SQL Editor**) :
1. Exécutez le script [`supabase/schema.sql`](supabase/schema.sql) pour créer les tables, énumérations et politiques RLS.
2. *(Optionnel)* Exécutez [`supabase/seed.sql`](supabase/seed.sql) pour charger le jeu de données de test complet.

### 5. Lancer le serveur de développement
```bash
npm run dev
```
L'application est accessible sur : `http://localhost:8080`

---

## Tests Unitaires & Qualité de Code

Le projet intègre une suite de tests automatisés avec **Vitest** couvrant la logique métier (calcul du risque d'attrition, formatage monétaire, cycle de vie des abonnements) :

```bash
# Lancer les tests unitaires
npm run test

# Lancer les tests en mode watch
npm run test:watch

# Compiler l'application pour la production
npm run build
```

---

## Mise en Valeur sur votre CV Développeur

Si vous présentez ce projet lors d'un entretien technique ou sur votre portfolio, voici les points forts d'ingénierie à souligner :

1. **Architecture SaaS & Relationnel Robuste** : Modélisation complète sous PostgreSQL avec gestion des clés étrangères en cascade, contraintes d'intégrité et Row Level Security (RLS).
2. **Gestion d'État Serveur Avancée (TanStack Query)** : Mise en cache, invalidation optimiste des requêtes lors des mutations (ex : l'ajout d'un abonnement génère et synchronise immédiatement la comptabilité et les stats du dashboard).
3. **Optimisation des Performances & Code-Splitting** : Configuration Rollup personnalisée dans Vite découpant le bundle en chunks optimisés (`vendor`, `ui`, `charts`, `exportUtils`) pour un First Contentful Paint ultra-rapide.
4. **Algorithme d'Analyse Comportementale** : Évaluation heuristique du risque de churn basée sur la fréquence d'entraînement mobile sur 30 et 60 jours.
5. **Génération de Documents Côté Client** : Création dynamique de documents PDF haute résolution pour la facturation et export Excel de données relationnelles tabulaires.
6. **Code Propre & Typage Strict** : 100% TypeScript sans `any` permissifs, composants shadcn/ui personnalisés et respect des principes d'accessibilité (WAI-ARIA).

---

## Licence

Ce projet est sous licence [MIT](LICENSE). Libre d'utilisation pour vos projets personnels et présentations professionnelles.

---

<p align="center">
  Développé avec passion pour propulser les performances des salles de sport modernes
</p>
