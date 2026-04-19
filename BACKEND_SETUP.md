# 🔧 Configuration du Backend - Guide Complet

## 📋 Table des matières

1. [Aperçu rapide](#aperçu-rapide)
2. [Configuration PayPal](#configuration-paypal)
3. [Configuration Supabase](#configuration-supabase)
4. [Configuration des Variables d'Environnement](#configuration-des-variables-denvironnement)
5. [Routes API](#routes-api)
6. [Authentification](#authentification)
7. [Déploiement](#déploiement)

---

## Aperçu rapide

Le backend est construit avec :
- **Framework** : Express.js (TypeScript)
- **Base de données** : PostgreSQL (Supabase)
- **Paiement** : PayPal API
- **Authentification** : Supabase Auth + JWT

### Architecture rapide
```
Client Frontend
     ↓
Express Server (port 8080)
     ↓
Supabase (Database + Auth)
PayPal API
```

---

## Configuration PayPal

### Étape 1 : Obtenir les credentials

1. Aller sur : https://developer.paypal.com/dashboard
2. Se connecter avec votre compte PayPal Developer
3. Aller à **"Apps & Credentials"**
4. Sélectionner **"Sandbox"** (pour développement)
5. Copier les valeurs sous "Default" :
   - **Client ID** (commence par "AXD...")
   - **Secret** (commence par "EKn...")

### Étape 2 : Ajouter au .env

```env
VITE_PAYPAL_CLIENT_ID=votre_client_id_sandbox
PAYPAL_CLIENT_SECRET=votre_secret_sandbox
VITE_PAYPAL_MODE=sandbox
```

### Pour la Production

1. Même processus mais sélectionner **"Live"** au lieu de "Sandbox"
2. Ajouter au .env de production :
```env
VITE_PAYPAL_CLIENT_ID=votre_client_id_live
PAYPAL_CLIENT_SECRET=votre_secret_live
VITE_PAYPAL_MODE=production
```

---

## Configuration Supabase

### Étape 1 : Créer un projet

1. Aller sur : https://supabase.com
2. Cliquer sur **"New Project"**
3. Remplir les détails (sélectionner région Europe de préférence)
4. Attendre la création

### Étape 2 : Récupérer les credentials

1. Aller à **Project Settings → API**
2. Copier :
   - **Project URL** (ex: https://hjdahlbicvyujgiecuqr.supabase.co)
   - **anon key** (clé publique)
   - **service_role key** (clé secrète)

### Étape 3 : Ajouter au .env

```env
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre_anon_key
SUPABASE_SERVICE_ROLE_KEY=votre_service_role_key
```

### Étape 4 : Créer les tables

1. Aller à **SQL Editor** dans Supabase
2. Créer une nouvelle requête
3. Copier le contenu de `server/migrations/001_initial_schema.sql`
4. Exécuter

Les tables créées :
- `users` - Profils utilisateurs
- `products` - Catalogue de produits
- `orders` - Commandes
- `order_items` - Articles de commandes
- `user_favorites` - Favoris des utilisateurs
- `product_images` - Images des produits
- `product_reviews` - Avis clients

---

## Configuration des Variables d'Environnement

### Fichier .env local

Créer un fichier `.env` à la racine du projet :

```env
# ============ PAYPAL ============
VITE_PAYPAL_CLIENT_ID=AXDIjQ0xuS2k0hyHnD2X6G5wNboByxvCj4uMiZQYZFuZP6RxqEQrsb0y-xEXQFYPVFbO9RuaXvhxDiJI
PAYPAL_CLIENT_SECRET=EKn1Ud0ggFKdQp6Ku5w0UrgzW85gJtwlb-486uN1QV99YJH6ENs1pW78MIXVH3QlVlDjAYE3kKODHAhV
VITE_PAYPAL_MODE=sandbox

# ============ SUPABASE ============
VITE_SUPABASE_URL=https://hjdahlbicvyujgiecuqr.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ============ GÉNÉRAL ============
NODE_ENV=development
```

### Variables pour Netlify/Vercel

1. Aller à **Settings → Environment Variables**
2. Ajouter les mêmes variables
3. Les variables `VITE_*` sont publiques et exposées au client
4. Les autres restent privées au serveur

---

## Routes API

### 🔐 Authentification

#### POST /api/auth/register
Créer un nouvel utilisateur

**Body :**
```json
{
  "email": "user@example.com",
  "password": "securePass123!",
  "nom": "Ahmed",
  "prenom": "Ali",
  "telephone": "+212600000000",
  "ville": "Casablanca"
}
```

**Response :**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

#### POST /api/auth/login
Authentifier un utilisateur

**Body :**
```json
{
  "email": "user@example.com",
  "password": "securePass123!"
}
```

**Response :**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "nom": "Ahmed",
    "prenom": "Ali"
  }
}
```

---

### 📦 Produits

#### GET /api/products
Récupérer tous les produits

**Query :** `?category=Medical`

**Response :**
```json
{
  "success": true,
  "data": [
    {
      "id": "kit1",
      "name": "حزمة الإسعافات",
      "price": 300,
      "category": "Medical",
      "description": "..."
    }
  ]
}
```

#### GET /api/products/:id
Récupérer un produit spécifique

---

### 👤 Utilisateurs

#### GET /api/users/me
Récupérer le profil de l'utilisateur actuel

**Auth :** Requiert token JWT

#### PUT /api/users/me
Mettre à jour le profil

**Body :**
```json
{
  "nom": "Ahmed",
  "prenom": "Ali",
  "telephone": "+212600000000",
  "ville": "Casablanca"
}
```

---

### ❤️ Favoris

#### GET /api/favorites
Récupérer les favoris

**Auth :** Requiert token JWT

**Response :**
```json
{
  "success": true,
  "data": ["kit1", "kit2"]
}
```

#### POST /api/favorites
Ajouter aux favoris

**Body :**
```json
{
  "productId": "kit1"
}
```

#### DELETE /api/favorites/:productId
Supprimer des favoris

---

### 🛒 Commandes

#### POST /api/orders
Créer une commande

**Body :**
```json
{
  "items": [
    {
      "productId": "kit1",
      "productName": "حزمة الإسعافات",
      "quantity": 1,
      "price": 300
    }
  ],
  "total": 300,
  "city": "Casablanca",
  "address": "Rue X, Quartier Y",
  "paymentMethod": "paypal",
  "paypalOrderId": "7A82434..."
}
```

#### GET /api/orders/:id
Récupérer une commande

#### GET /api/orders
Récupérer les commandes de l'utilisateur

**Auth :** Requiert token JWT

---

### 💳 PayPal

#### POST /api/paypal/order
Créer une commande PayPal

**Body :**
```json
{
  "amount": 250,
  "currency": "MAD",
  "description": "Achat produit SHM"
}
```

#### POST /api/paypal/verify
Vérifier une commande PayPal

**Body :**
```json
{
  "paypalOrderId": "7A82434..."
}
```

---

## Authentification

### Flow JWT

1. **Utilisateur se connecte** → POST /api/auth/login
2. **Server retourne un token** → `Authorization: Bearer <token>`
3. **Client envoie le token** dans les headers pour les requêtes protégées
4. **Server vérifie le token** avant d'accorder l'accès

### Envoyer le token

```typescript
const response = await fetch('/api/users/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

## Déploiement

### Sur Netlify

1. Connecter votre repo GitHub → Netlify
2. Build command : `npm run build`
3. Publish directory : `dist`
4. Ajouter les environment variables :
   - VITE_PAYPAL_CLIENT_ID
   - PAYPAL_CLIENT_SECRET
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY

### Sur Vercel

1. Connecter votre repo → Vercel
2. Ajouter les environment variables
3. Le déploiement est automatique

---

## Checklist de Configuration

- [ ] Créer un projet Supabase
- [ ] Récupérer les credentials PayPal (Sandbox)
- [ ] Copier les variables d'environnement dans `.env`
- [ ] Exécuter la migration SQL dans Supabase
- [ ] Tester `/api/ping` localement
- [ ] Tester l'authentification (register/login)
- [ ] Tester la création de commande
- [ ] Configurer PayPal en Production
- [ ] Déployer sur Netlify/Vercel
- [ ] Ajouter les variables d'environnement en production

---

## Support & Debugging

### Erreurs PayPal courantes

| Erreur | Cause | Solution |
|--------|-------|----------|
| 401 Unauthorized | Credentials invalides | Vérifier CLIENT_ID & SECRET |
| 400 Bad Request | Montant/devise invalides | Vérifier format du montant |
| 406 Not Acceptable | Headers mal formés | Vérifier Content-Type |

### Erreurs Supabase courantes

| Erreur | Cause | Solution |
|--------|-------|----------|
| Table does not exist | Migration non exécutée | Exécuter le SQL dans Supabase |
| RLS violation | Pas d'accès utilisateur | Vérifier les policies RLS |
| Foreign key error | Table référencée manquante | Vérifier l'ordre de création |

---

## Ressources

- PayPal Developer : https://developer.paypal.com
- Supabase Docs : https://supabase.com/docs
- Express.js : https://expressjs.com
- Zod Validation : https://zod.dev
