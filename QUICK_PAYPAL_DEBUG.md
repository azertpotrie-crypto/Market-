# 🚨 Dépannage Rapide PayPal - Actions Immédiates

## 📋 Votre Situation

Vous recevez l'erreur :
```
❌ Error creating PayPal order: Failed to create PayPal order
❌ JSON.parse error from PayPal SDK
```

Les variables d'environnement **SONT** configurées ✅  
Le serveur **EST** en cours d'exécution ✅

---

## 🔍 Action 1 : Tester l'Endpoint de Diagnostic

Ouvrez une nouvelle onglet du navigateur et accédez à :

```
http://localhost:8080/api/paypal/diagnose
```

**Vous devriez voir quelque chose comme :**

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

---

### ✅ Si `tokenObtained: true` 
→ Vos credentials sont **valides** et PayPal répond correctement

### ❌ Si `tokenObtained: false`
→ **Vos credentials PayPal sont incorrects**

---

## 🔐 Action 2 : Vérifier les Credentials PayPal

Si le diagnostic indique `tokenObtained: false` :

### Étape A : Aller sur PayPal Developer

1. Ouvrir : https://developer.paypal.com/dashboard
2. Se connecter avec votre compte PayPal
3. **⚠️ TRÈS IMPORTANT** : Vérifier que **"Sandbox"** est sélectionné en haut
4. Aller à **"Apps & Credentials"**
5. Copier les valeurs exactes :
   - **Client ID** (commence par "AXD...")
   - **Secret** (commence par "EKn...")

### Étape B : Mettre à jour .env

Remplacer dans votre `.env` :

```env
# AVANT (valeurs incorrectes/anciennes)
VITE_PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...

# APRÈS (nouvelles valeurs de PayPal Developer)
VITE_PAYPAL_CLIENT_ID=copiez_votre_client_id_ici
PAYPAL_CLIENT_SECRET=copiez_votre_secret_ici
```

### Étape C : Redémarrer le Serveur

```bash
# 1. Arrêter le serveur (Ctrl+C dans le terminal)
# 2. Relancer
pnpm dev
```

### Étape D : Tester à Nouveau

Accéder à `http://localhost:8080/api/paypal/diagnose`

---

## 💳 Action 3 : Tester la Création de Commande

Une fois que le diagnostic retourne `tokenObtained: true`, tester la création de commande :

### Depuis le Navigateur (Mode Console)

```javascript
// Ouvrir la console du navigateur (F12 → Console)
// Coller et exécuter :

const response = await fetch('/api/paypal/order', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    amount: 50,
    currency: 'MAD',
    description: 'Test'
  })
});

console.log('Status:', response.status);
const data = await response.json();
console.log('Response:', data);
```

**Vous devriez voir :**
```javascript
Status: 200
Response: {
  success: true,
  paypalOrderId: "7A82434...",
  orderDetails: {...}
}
```

---

## 📝 Checklist de Dépannage

- [ ] **Diagnostic retourne `tokenObtained: true`** → Credentials OK
- [ ] **Test de création retourne `success: true`** → API OK  
- [ ] **Bouton PayPal s'affiche correctement** → Interface OK
- [ ] **Paiement s'approuve** → Flux complet OK

---

## 🚨 Problèmes Courants et Solutions

| Problème | Cause | Solution |
|----------|-------|----------|
| `tokenObtained: false` | Credentials invalides | Regénérer depuis PayPal Developer |
| `JSON.parse error` | Réponse non-JSON du serveur | Vérifier les logs du serveur |
| Bouton ne s'affiche pas | PayPal SDK non chargé | Vérifier que Client ID est correct |
| Paiement échoue après approbation | Problème de capture | Vérifier les logs du serveur |

---

## 🔧 Si Rien ne Fonctionne

### Étape 1 : Consulter les Logs du Serveur

Regarder la console où vous avez lancé `pnpm dev`. Vous devriez voir :

```
💳 Creating PayPal order: 50 MAD
Mode: sandbox
✅ PayPal credentials found
🔑 Getting PayPal access token...
📤 Sending order to PayPal...
```

**Si vous voyez ❌ : noter l'erreur exacte**

### Étape 2 : Vérifier votre Connexion Internet

PayPal API doit être accessible. Tester :

```bash
curl -I https://api.sandbox.paypal.com/v2/
# Vous devriez avoir une réponse 401 ou 403 (mais c'est OK, c'est juste vérifie que le domaine répond)
```

### Étape 3 : Réinitialiser Complètement

```bash
# Arrêter le serveur (Ctrl+C)

# Réinstaller les dépendances
pnpm install

# Relancer
pnpm dev

# Tester le diagnostic
# http://localhost:8080/api/paypal/diagnose
```

---

## 📞 Support

Si vous avez toujours des problèmes :

1. **Vérifier les logs du serveur** - copier le message d'erreur complet
2. **Vérifier le diagnostic** - est-ce que `tokenObtained` est true/false ?
3. **Vérifier vos credentials** - viennent-ils de https://developer.paypal.com/dashboard ?
4. **Mode Sandbox ?** - Vérifier que "Sandbox" est sélectionné dans PayPal Developer

---

## ✨ Une Fois que Ça Fonctionne

Une fois que le diagnostic retourne `tokenObtained: true` :

1. Le bouton PayPal s'affichera correctement
2. Vous pourrez créer une commande
3. Le paiement s'approuvera sans erreur
4. Votre magasin fonctionnera normalement

**Félicitations !** 🎉 PayPal est maintenant configuré.
