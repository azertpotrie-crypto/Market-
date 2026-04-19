# 🔧 Guide de Dépannage PayPal

## 🐛 L'erreur : "Failed to create PayPal order"

Cette erreur signifie que le serveur ne peut pas créer une commande PayPal. Voici comment la résoudre étape par étape.

---

## ✅ Étape 1 : Vérifier la Configuration

### Vérifier les variables d'environnement

1. Assurez-vous que votre fichier `.env` contient :

```env
VITE_PAYPAL_CLIENT_ID=AXDIjQ0xuS2k0hyHnD2X6G5wNboByxvCj4uMiZQYZFuZP6RxqEQrsb0y-xEXQFYPVFbO9RuaXvhxDiJI
PAYPAL_CLIENT_SECRET=EKn1Ud0ggFKdQp6Ku5w0UrgzW85gJtwlb-486uN1QV99YJH6ENs1pW78MIXVH3QlVlDjAYE3kKODHAhV
VITE_PAYPAL_MODE=sandbox
```

2. **Redémarrer le serveur** après avoir modifié `.env`

```bash
# Arrêter le serveur (Ctrl+C)
# Relancer
pnpm dev
```

⚠️ **Important** : Les variables d'environnement ne sont chargées qu'au démarrage du serveur. Si vous les modifiez, vous **DEVEZ** redémarrer.

---

## 🔍 Étape 2 : Utiliser l'Endpoint de Diagnostic

Un nouvel endpoint a été ajouté pour vérifier votre configuration :

```bash
# Depuis votre navigateur, ouvrez :
http://localhost:8080/api/paypal/diagnose

# Ou avec curl :
curl http://localhost:8080/api/paypal/diagnose
```

**Réponse attendue** :
```json
{
  "mode": "sandbox",
  "clientIdConfigured": true,
  "clientIdLength": 97,
  "clientSecretConfigured": true,
  "clientSecretLength": 97,
  "apiBase": "https://api.sandbox.paypal.com/v2",
  "timestamp": "2024-01-15T10:30:00Z",
  "tokenObtained": true
}
```

**Si `tokenObtained` est `false`** → Vos credentials sont incorrects

---

## 🚀 Étape 3 : Obtenir les Bonnes Credentials

### Pour le SANDBOX (Développement)

1. Aller sur : https://developer.paypal.com/dashboard
2. Se connecter avec votre compte PayPal Developer
3. **IMPORTANT** : Sélectionner **"Sandbox"** en haut à droite
4. Aller à **"Apps & Credentials"**
5. Sous "Default Application", copier :
   - **Client ID**
   - **Secret**

```env
# Exemple (À REMPLACER par vos vrais credentials)
VITE_PAYPAL_CLIENT_ID=AXDIjQ0xuS2k0hyHnD2X6G5wNboByxvCj4uMiZQYZFuZP6RxqEQrsb0y-xEXQFYPVFbO9RuaXvhxDiJI
PAYPAL_CLIENT_SECRET=EKn1Ud0ggFKdQp6Ku5w0UrgzW85gJtwlb-486uN1QV99YJH6ENs1pW78MIXVH3QlVlDjAYE3kKODHAhV
VITE_PAYPAL_MODE=sandbox
```

### Pour la PRODUCTION (Avant de déployer)

1. Même processus, mais sélectionner **"Live"** au lieu de "Sandbox"
2. Utiliser les credentials "Live" en production

---

## 🧪 Étape 4 : Tester Localement

### Test 1 : Vérifier le Diagnostic

```bash
curl http://localhost:8080/api/paypal/diagnose | json_pp
```

✅ Si `tokenObtained: true` → Configuration correcte

### Test 2 : Créer une Commande PayPal

```bash
curl -X POST http://localhost:8080/api/paypal/order \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "currency": "MAD",
    "description": "Test order"
  }' | json_pp
```

**Réponse attendue** :
```json
{
  "success": true,
  "paypalOrderId": "7A82434...",
  "orderDetails": { ... },
  "approvalUrl": "https://www.sandbox.paypal.com/..."
}
```

### Test 3 : Tester depuis l'Interface

1. Aller sur la page du produit
2. Cliquer sur "Acheter avec PayPal"
3. Le bouton PayPal devrait s'afficher
4. Cliquer pour voir le formulaire de paiement

---

## ❌ Erreurs Courantes et Solutions

### Erreur : "JSON.parse error" + "Failed to create PayPal order"

**Cause** : Le serveur retourne une erreur HTML au lieu du JSON

**Solutions** :
1. Vérifier que `.env` contient `VITE_PAYPAL_CLIENT_ID` et `PAYPAL_CLIENT_SECRET`
2. Redémarrer le serveur (`pnpm dev`)
3. Vérifier que les credentials sont correctes (sans espaces)
4. Tester le diagnostic : `http://localhost:8080/api/paypal/diagnose`

---

### Erreur : "PayPal Client ID not configured on server"

**Cause** : `VITE_PAYPAL_CLIENT_ID` n'est pas défini dans `.env`

**Solution** :
```env
# Ajouter à .env
VITE_PAYPAL_CLIENT_ID=votre_client_id_ici
PAYPAL_CLIENT_SECRET=votre_secret_ici
```

**Puis redémarrer le serveur** !

---

### Erreur : "401 Unauthorized" + "Failed to authenticate with PayPal"

**Cause** : Les credentials PayPal sont invalides ou expirés

**Solutions** :
1. Vérifier que vous avez copié les credentials du bon mode (Sandbox ou Production)
2. Vérifier qu'il n'y a pas d'espaces au début/fin
3. Aller sur https://developer.paypal.com/dashboard et regénérer les credentials
4. Redémarrer le serveur

---

### Erreur : "CORS error" ou "No 'Access-Control-Allow-Origin'"

**Cause** : CORS n'est pas configuré pour votre domaine

**Solution** : Vérifier `server/index.ts` et ajouter votre domaine :

```typescript
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8080",
    "https://votre-domaine.com",  // ← Ajouter votre domaine
  ],
  credentials: true,
}));
```

---

## 📊 Checklist de Configuration

- [ ] Fichier `.env` créé avec `VITE_PAYPAL_CLIENT_ID`
- [ ] Fichier `.env` créé avec `PAYPAL_CLIENT_SECRET`
- [ ] Fichier `.env` créé avec `VITE_PAYPAL_MODE=sandbox`
- [ ] Serveur redémarré après modification de `.env`
- [ ] Diagnostic retourne `"tokenObtained": true`
- [ ] Créer une commande PayPal retourne un `paypalOrderId`
- [ ] Bouton PayPal s'affiche correctement sur la page

---

## 🔗 Ressources Utiles

- **PayPal Developer Dashboard** : https://developer.paypal.com/dashboard
- **Obtenir les Credentials** : https://developer.paypal.com/docs/platforms/get-started/
- **Documentation PayPal Orders API** : https://developer.paypal.com/docs/api/orders/v2/
- **Tester PayPal** : https://www.sandbox.paypal.com (utiliser vos comptes de test)

---

## 🆘 Si Rien ne Fonctionne

1. Vérifier les logs du serveur (console)
2. Tester le diagnostic : `/api/paypal/diagnose`
3. Vérifier que votre connexion Internet fonctionne
4. Supprimer le fichier `.env` et créer une nouvelle copie de `.env.example`
5. Redémarrer complètement le serveur

**Consulter les logs complets** :
- Ouvrir la console du serveur (où vous avez lancé `pnpm dev`)
- Chercher les messages avec ❌ (erreurs) et 🔑 (PayPal logs)

---

## 💡 Astuce : Logs Détaillés

Pour voir exactement ce qui se passe, regardez la console du serveur quand vous créez une commande PayPal. Vous verrez quelque chose comme :

```
💳 Creating PayPal order: 100 MAD
Mode: sandbox
✅ PayPal credentials found
🔑 Getting PayPal access token...
📤 Sending order to PayPal...
Request URL: https://api.sandbox.paypal.com/v2/checkout/orders
📬 PayPal response status: 201 Created
✅ PayPal order created successfully!
PayPal Order ID: 7A82434...
✅ Returning order to client
```

Si vous voyez ❌ au lieu de ✅, il y a un problème à cette étape.
