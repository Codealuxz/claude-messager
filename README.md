# Claude Messager

API qui permet à Claude Code d'envoyer des notifications Discord et de poser des questions via un bot Discord.

## Setup

### 1. Variables d'environnement

Copier `.env.example` en `.env` et remplir :

```
DISCORD_TOKEN=    # Token du bot Discord
CHANNEL_ID=       # ID du salon Discord
USER_ID=          # ID Discord de l'utilisateur à ping
API_SECRET=       # Secret pour authentifier les requêtes API
PORT=3847         # Port de l'API (optionnel, défaut: 3847)
```

### 2. Installer et lancer

```bash
npm install
node server.js
```

### 3. Ajouter au CLAUDE.md

Ajouter le bloc ci-dessous dans `~/.claude/CLAUDE.md` (instructions globales de Claude Code) pour qu'il utilise l'API automatiquement.

Remplacer :
- `ton-domaine.com` par le domaine où l'API est déployée
- `TON_API_SECRET` par la valeur de `API_SECRET` du `.env`

---

**Bloc à copier dans CLAUDE.md :**

    # Notifications Discord

    **OBLIGATOIRE** : Toujours envoyer une notification Discord. Ne JAMAIS oublier. C'est une étape aussi importante que le commit lui-même.

    **Règle absolue** : Après CHAQUE commit+push ou fin de tâche, envoyer IMMÉDIATEMENT une notification Discord AVANT de faire quoi que ce soit d'autre (vérifier Dokploy, etc.). C'est la PREMIÈRE chose à faire après un push.

    Envoyer une notification Discord via webhook pour prévenir et faire venir voir :
    - Quand une tâche est terminée (résumé de ce qui a été fait) — **TOUJOURS, sans exception**
    - Quand un commit+push est fait — **TOUJOURS, même pour un petit fix**
    - Quand tu n'es pas sûr de quelque chose et que tu as besoin d'un avis
    - Quand tu as besoin d'une info ou d'une décision pour continuer
    - Quand il y a un blocage ou une erreur que tu ne peux pas résoudre seul
    - Quand un déploiement est fini
    - Quand une erreur critique est détectée (sans ping, juste un embed)
    - Quand tu détectes une faille de sécurité en codant (ping immédiat, priorité max)
    - Quand un test échoue plusieurs fois et que tu ne trouves pas la cause
    - Quand une action nécessite un accès ou un mot de passe que tu n'as pas
    - Quand tu trouves quelque chose d'important ou une suggestion d'amélioration (sans ping, juste un embed)
    - Quand tu veux commenter quelque chose d'important (sans ping, juste un embed informatif)
    - Quand tu remarques un problème ailleurs dans le code (sans ping, juste un embed)
    - Quand tu remarques du code dupliqué ou mort qui pourrait être nettoyé (sans ping, juste un embed)

    API Claude Messager : `https://ton-domaine.com`

    **IMPORTANT** : Toujours utiliser **node** (pas curl) pour envoyer les requêtes, car curl sur Windows casse les accents UTF-8.

    **Envoyer un message (sans attendre de réponse) :**
    ```
    node -e "const https=require('https');const data=JSON.stringify({title:'Titre',description:'Details',color:'info',ping:true});const req=https.request({hostname:'ton-domaine.com',path:'/send',method:'POST',headers:{'Content-Type':'application/json; charset=utf-8','x-api-secret':'TON_API_SECRET','Content-Length':Buffer.byteLength(data)}},res=>{let b='';res.on('data',c=>b+=c);res.on('end',()=>console.log(b))});req.write(data);req.end()"
    ```

    **Poser une question (attendre la réponse) :**
    ```
    node -e "const https=require('https');const data=JSON.stringify({title:'Question',description:'Details'});const req=https.request({hostname:'ton-domaine.com',path:'/ask',method:'POST',headers:{'Content-Type':'application/json; charset=utf-8','x-api-secret':'TON_API_SECRET','Content-Length':Buffer.byteLength(data)}},res=>{let b='';res.on('data',c=>b+=c);res.on('end',()=>console.log(b))});req.write(data);req.end()"
    ```
    Le endpoint /ask retourne `{"status": "replied", "response": "la reponse"}` ou `{"status": "timeout"}`.

    Couleurs disponibles : `info` (bleu), `error` (rouge), `success` (vert), `warning` (jaune)

    **Quand utiliser /send vs /ask :**
    - `/send` avec `ping: true` : tâche finie, déploiement fini, faille de sécurité, test qui fail, accès manquant
    - `/send` avec `ping: false` : erreur critique, suggestions, commentaires, problèmes ailleurs, code mort
    - `/ask` : quand tu as besoin d'un avis, d'une info ou d'une décision pour continuer (tu attends la réponse avant de reprendre)
