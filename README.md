# VeilleAI

Application SaaS de veille web automatique. Configurez des sources (RSS ou pages web) et des mots-clés, recevez un digest quotidien intelligent par email et/ou Telegram.

## Stack technique

- **Next.js 15** — App Router, TypeScript strict
- **Supabase** — Base de données PostgreSQL + authentification
- **OpenAI** — Scoring de pertinence + rédaction du digest
- **Resend** — Envoi des emails HTML
- **Telegram Bot API** — Notifications Telegram
- **Vercel Cron Jobs** — Déclenchement quotidien du pipeline
- **cheerio** — Scraping de pages web statiques
- **rss-parser** — Parsing de flux RSS
- **Tailwind CSS** — Styles, thème sombre

## Prérequis

- Node.js 20+
- Compte [Supabase](https://supabase.com)
- Compte [OpenAI](https://platform.openai.com)
- Compte [Resend](https://resend.com)
- Bot Telegram créé via [@BotFather](https://t.me/botfather)

## Installation

```bash
git clone <repo>
cd veilleai
npm install
cp .env.example .env.local
```

Remplissez les variables dans `.env.local` (voir ci-dessous), puis :

```bash
npm run dev
```

## Variables d'environnement

```env
NEXT_PUBLIC_SUPABASE_URL=        # URL de votre projet Supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Clé anon publique Supabase
SUPABASE_SERVICE_ROLE_KEY=       # Clé service role (jamais côté client)
OPENAI_API_KEY=                  # Clé API OpenAI
RESEND_API_KEY=                  # Clé API Resend
RESEND_FROM_EMAIL=               # Email expéditeur vérifié (ex: noreply@votredomaine.com)
TELEGRAM_BOT_TOKEN=              # Token du bot Telegram (via @BotFather)
CRON_SECRET=                     # Secret aléatoire pour sécuriser l'endpoint cron
NEXT_PUBLIC_APP_URL=             # URL publique de l'app (ex: https://veilleai.com)
```

## Base de données Supabase

1. Créez un projet Supabase
2. Allez dans **SQL Editor** et exécutez le fichier `supabase/migrations/001_initial.sql`
3. Cela créera toutes les tables, les politiques RLS et le trigger de création de profil

## Configuration du bot Telegram

1. Créez un bot via [@BotFather](https://t.me/botfather) et copiez le token
2. Configurez le webhook pour pointer vers votre app :

```bash
curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://votre-app.vercel.app/api/telegram/webhook"}'
```

## Déploiement sur Vercel

1. Connectez votre repo GitHub à Vercel
2. Ajoutez toutes les variables d'environnement dans les paramètres du projet
3. Déployez — les cron jobs sont automatiquement configurés via `vercel.json`

## Pipeline de génération du digest

Le pipeline s'exécute toutes les heures via Vercel Cron. Pour chaque utilisateur dont l'heure d'envoi correspond :

1. Récupération des sources actives
2. Pour chaque source : parsing RSS ou scraping web
3. Déduplication via hash SHA-256 des URLs
4. Filtrage par mots-clés (avant appel IA)
5. Scoring de pertinence via OpenAI (score ≥ 0.6 retenu)
6. Génération du digest via OpenAI
7. Envoi par email (Resend) et/ou Telegram
8. Sauvegarde dans l'historique

## Commandes

```bash
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run type-check   # Vérification TypeScript
npm run lint         # ESLint
```

## Structure du projet

```
app/
  (auth)/            # Pages login/register
  (dashboard)/       # Dashboard protégé
    dashboard/       # Tableau de bord + digests
    sources/         # Gestion des sources
    parametres/      # Préférences utilisateur
  api/               # API routes
    cron/digest/     # Endpoint Vercel Cron
    sources/         # CRUD sources
    digest/trigger/  # Déclenchement manuel
    profiles/        # Profil utilisateur
    telegram/        # Connexion + webhook bot
lib/
  scraper/           # RSS + web scraping
  ai/                # Score articles + génération digest
  notifications/     # Email (Resend) + Telegram
  pipeline/          # Orchestration du pipeline complet
  supabase/          # Clients Supabase (browser + server)
components/
  ui/                # Button, Input, Card, Badge, Toggle
  layout/            # Sidebar, Header
  sources/           # SourceCard, SourceForm, SourceList
  digest/            # DigestCard
supabase/
  migrations/        # SQL de création des tables
types/               # Types TypeScript partagés
```

## Notes importantes

- Le client Supabase avec `service_role_key` n'est **jamais** utilisé côté client
- Les modèles OpenAI utilisés : `gpt-4o-mini` (configurable dans `lib/ai/`)
- Timeout de 10s par source scrapée avec retry automatique
- Rate limiting de 500ms entre chaque source pour éviter le bannissement
- Les articles sont tronqués à 300 chars avant envoi à l'IA (maîtrise des coûts)
