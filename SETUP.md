# SAHA v2 — Guide d'installation

## ✅ Ce qui a changé dans v2

- ✨ **Auth complète** — Email + Google OAuth
- 🔐 **Sessions persistantes** — via Supabase Auth
- ☁️ **Base de données cloud** — Supabase PostgreSQL (plus de better-sqlite3 !)
- 🧹 **Input simplifié** — texte uniquement, sans mic ni upload
- 👤 **Profil utilisateur** dans la sidebar
- 🚪 **Logout** propre
- 📱 **Responsive premium** — mobile et desktop

---

## 🚀 Installation en 4 étapes

### Étape 1 : Créer ton projet Supabase (gratuit)

1. Va sur https://supabase.com
2. Clique "New project"
3. Donne-lui un nom (ex: "saha"), choisis un mot de passe fort
4. Attends ~1 minute que le projet soit prêt

### Étape 2 : Créer la base de données

1. Dans ton projet Supabase → **SQL Editor** → **New query**
2. Copie tout le contenu de `lib/supabase/schema.sql`
3. Colle-le et clique **Run**
4. Tu devrais voir "Success" ✅

### Étape 3 : Configurer les variables d'environnement

1. Dans Supabase → **Settings** → **API**
2. Copie **Project URL** et **anon public key**
3. Dans ton projet SAHA, crée `.env.local` :

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=tinyllama:1.1b
```

### Étape 4 : Lancer l'app

```bash
npm install
npm run dev
```

Ouvre http://localhost:3000 — tu vas être redirigé vers la page de connexion.

---

## 🔑 Activer la connexion Google (optionnel)

### Sur Google Cloud Console

1. Va sur https://console.cloud.google.com
2. Crée un nouveau projet (ou utilise un existant)
3. Active **"Google+ API"** ou **"Google Identity"**
4. Va dans **Credentials** → **Create Credentials** → **OAuth client ID**
5. Application type : **Web application**
6. Authorized redirect URIs : 
   ```
   https://xxxx.supabase.co/auth/v1/callback
   ```
   (remplace xxxx par ton project ID Supabase)
7. Copie le **Client ID** et **Client Secret**

### Sur Supabase

1. Dans ton projet → **Authentication** → **Providers**
2. Trouve **Google** → Active-le
3. Colle le **Client ID** et **Client Secret**
4. Sauvegarde

C'est tout ! Le bouton "Continuer avec Google" va fonctionner.

---

## 📧 Auth Email (fonctionne par défaut)

L'auth email fonctionne immédiatement. Supabase envoie des emails de confirmation.

Pour le développement, désactive la confirmation email :
- Supabase → **Authentication** → **Settings** → **Email Auth**
- Désactive "Confirm email"

---

## 🦙 Prérequis Ollama

```bash
# Installer depuis https://ollama.com
ollama pull tinyllama:1.1b     # Rapide, léger
ollama pull nomic-embed-text    # Pour les embeddings (optionnel dans v2)
```

---

## 📁 Structure des fichiers

```
app/
├── auth/
│   ├── login/page.tsx         # Page de connexion
│   ├── register/page.tsx      # Page d'inscription
│   └── callback/route.ts      # Callback OAuth
├── chat/page.tsx              # Page principale (protégée)
├── api/
│   ├── chat/route.ts          # Streaming chat
│   ├── conversations/route.ts
│   └── memory/route.ts
└── globals.css

components/
├── auth/
│   └── AuthForm.tsx           # Formulaire login/register + Google
└── chat/
    ├── ChatApp.tsx            # Container principal
    ├── Sidebar.tsx            # Sidebar + profil utilisateur + logout
    ├── ChatView.tsx           # Messages + input
    └── MemoryDrawer.tsx       # Tiroir mémoire

lib/
├── supabase/
│   ├── client.ts             # Client browser
│   ├── server.ts             # Client serveur
│   ├── db.ts                 # Toutes les requêtes DB
│   └── schema.sql            # Schema SQL à exécuter
├── ollama.ts                  # Client Ollama
├── memory.ts                  # Extraction mémoire
└── prompt.ts                  # System prompt
```

---

## 🔒 Sécurité

- **Row Level Security (RLS)** activé sur toutes les tables
- Chaque utilisateur ne voit que ses propres données
- Les routes API vérifient le token Supabase à chaque requête
- Les sessions sont gérées via des cookies httpOnly

---

## ✨ Features

- ✅ Login email + password
- ✅ Inscription email + password
- ✅ Continue with Google
- ✅ Sessions persistantes
- ✅ Logout
- ✅ Conversations par utilisateur
- ✅ Mémoire par utilisateur
- ✅ Sidebar responsive
- ✅ Mobile iOS-like
- ✅ Animations Framer Motion
- ✅ Streaming en temps réel
- ✅ Thinking indicator
- ✅ Suggestions de prompts
- ✅ Memory drawer avec skeleton loader
- ✅ Delete conversations
- ✅ Forget patterns

Enjoy SAHA v2 ! 🎉
