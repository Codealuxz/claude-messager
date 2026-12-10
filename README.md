<p align="center">
  <img src="docs/readme/hero.svg" alt="Claude Messager : Claude Code vous écrit sur Discord, une notification quand la tâche est finie, une question qui attend votre réponse" width="100%">
</p>

<p align="center">
  <b>Un petit serveur Node qui relie Claude Code à Discord : il vous prévient quand une tâche est finie et vous pose ses questions dans un salon.</b><br>
  Claude Code appelle une API HTTP, un bot poste le message. Pour une question, la requête reste ouverte jusqu'à votre réponse, qui revient dans le terminal.
</p>

<p align="center">
  <code>Node.js 24</code>&nbsp;&nbsp;<code>Express 4</code>&nbsp;&nbsp;<code>discord.js 14</code>&nbsp;&nbsp;<code>dotenv</code>&nbsp;&nbsp;<code>Docker</code>
</p>

---

## Ce que ça fait

<p align="center">
  <img src="docs/readme/feature-send.svg" alt="Notifier : un embed dans le salon, sans attendre" width="32%">&nbsp;<img src="docs/readme/feature-ask.svg" alt="Poser une question : la requête attend votre réponse" width="32%">&nbsp;<img src="docs/readme/feature-colors.svg" alt="Quatre couleurs : info, success, warning, error" width="32%">
  <img src="docs/readme/feature-ping.svg" alt="Mention à la demande : une notification sur le téléphone" width="32%">&nbsp;<img src="docs/readme/feature-fields.svg" alt="Champs en plus : des paires nom et valeur dans l'embed" width="32%">&nbsp;<img src="docs/readme/feature-secret.svg" alt="Protégé par un secret : en-tête x-api-secret, sinon 401" width="32%">
</p>

| | |
|---|---|
| **Notification** | `POST /send` poste un embed dans le salon `CHANNEL_ID` : titre, description, couleur et horodatage. La réponse `{"status":"sent"}` part dès que le message est posté |
| **Question** | `POST /ask` poste l'embed avec une mention de `USER_ID` et un pied de page qui invite à répondre dans le salon, puis garde la requête HTTP ouverte jusqu'au premier message de `USER_ID` dans ce salon |
| **Délai d'attente** | `timeout` en millisecondes, 300 000 (5 minutes) par défaut. Sans réponse à temps : `{"status":"timeout","response":null}` |
| **Couleurs** | `info` (bleu), `success` (vert), `warning` (jaune), `error` (rouge). Une valeur inconnue retombe sur la couleur par défaut de la route : `info` pour `/send`, `warning` pour `/ask` |
| **Mention** | `ping: true` sur `/send` ajoute `<@USER_ID>` au message, donc une notification sur le téléphone. `/ask` mentionne toujours |
| **Champs** | `fields` : tableau de `{ name, value, inline }` ajoutés à l'embed, sur les deux routes |
| **Authentification** | Chaque requête doit porter l'en-tête `x-api-secret` égal à `API_SECRET`, sinon `401`. Seule `/health` reste libre |
| **Santé** | `GET /health` dit si le bot est connecté. Tant qu'il ne l'est pas, `/send` et `/ask` répondent `503` |

## Comment ça marche

<p align="center">
  <img src="docs/readme/flow.svg" alt="Claude Code envoie POST /ask au serveur, le bot poste la question dans le salon Discord, votre réponse revient au terminal en JSON" width="100%">
</p>

1. **Claude Code** lance une commande `node` qui appelle l'API, avec le secret dans l'en-tête `x-api-secret`. Les consignes pour savoir quand le faire sont dans son `CLAUDE.md` (voir plus bas).
2. **Le serveur** vérifie le secret, construit un embed avec `EmbedBuilder` de discord.js et le poste dans le salon `CHANNEL_ID` par le bot.
3. **Pour `/send`**, il répond tout de suite `{"status":"sent"}`.
4. **Pour `/ask`**, il mentionne `USER_ID` puis attend avec un collecteur de messages (`awaitMessages`) le premier message de cet utilisateur dans le salon.
5. **Votre réponse** est renvoyée telle quelle dans le JSON, et Claude Code reprend son travail avec.

<p align="center">
  <img src="docs/readme/stat-routes.svg" alt="3 routes HTTP" width="32%">&nbsp;<img src="docs/readme/stat-timeout.svg" alt="5 minutes d'attente par défaut sur /ask" width="32%">&nbsp;<img src="docs/readme/stat-lines.svg" alt="108 lignes dans server.js" width="32%">
</p>

## Référence de l'API

Toutes les routes en `POST` attendent un corps JSON (`Content-Type: application/json`) et l'en-tête `x-api-secret`.

| Route | Rôle | Réponse |
|---|---|---|
| `POST /send` | Poste un embed, sans attendre de réponse | `{"status":"sent"}` |
| `POST /ask` | Poste une question avec mention et attend la réponse | `{"status":"replied","response":"..."}` ou `{"status":"timeout","response":null}` |
| `GET /health` | État du bot, sans secret | `{"status":"ok","bot":"Nom#0000"}` ou `{"status":"starting","bot":null}` |

### Corps de `POST /send`

| Champ | Type | Par défaut | Rôle |
|---|---|---|---|
| `title` | texte | `"Notification"` | Titre de l'embed |
| `description` | texte | vide | Texte de l'embed |
| `color` | `info`, `success`, `warning`, `error` | `info` | Couleur de la bande |
| `ping` | booléen | `false` | Mentionne `USER_ID` |
| `fields` | tableau | aucun | `{ name, value, inline }`, `inline` à `false` par défaut |

### Corps de `POST /ask`

| Champ | Type | Par défaut | Rôle |
|---|---|---|---|
| `title` | texte | `"Question"` | Titre de l'embed |
| `description` | texte | vide | La question |
| `color` | `info`, `success`, `warning`, `error` | `warning` | Couleur de la bande |
| `fields` | tableau | aucun | Comme pour `/send` |
| `timeout` | nombre (ms) | `300000` | Temps d'attente maximal de la réponse |

### Couleurs

| Valeur | Couleur | Code |
|---|---|---|
| `info` | bleu | `#3498DB` |
| `success` | vert | `#57F287` |
| `warning` | jaune | `#FEE75C` |
| `error` | rouge | `#ED4245` |

### Codes de réponse

| Code | Quand | Corps |
|---|---|---|
| `200` | Message posté, réponse reçue ou délai dépassé | voir plus haut |
| `401` | En-tête `x-api-secret` absent ou faux | `{"error":"Unauthorized"}` |
| `503` | Le bot n'est pas encore connecté à Discord | `{"error":"Bot pas encore pret"}` |
| `500` | Discord refuse l'envoi (salon introuvable, droits manquants, embed hors des limites de Discord...) | `{"error":"<message de l'erreur>"}` |

## Exemples d'appel

Avec `node` et le `fetch` intégré (Node 18 et plus). Remplacer `messager.example.com` par l'adresse du serveur et `VOTRE_API_SECRET` par la valeur de `API_SECRET`.

**Envoyer une notification :**

```bash
node -e "fetch('https://messager.example.com/send',{method:'POST',headers:{'Content-Type':'application/json','x-api-secret':'VOTRE_API_SECRET'},body:JSON.stringify({title:'Tâche terminée',description:'Le README est en ligne.',color:'success',ping:true})}).then(r=>r.json()).then(console.log)"
```

**Poser une question et attendre la réponse :**

```bash
node -e "fetch('https://messager.example.com/ask',{method:'POST',headers:{'Content-Type':'application/json','x-api-secret':'VOTRE_API_SECRET'},body:JSON.stringify({title:'Question',description:'On déploie maintenant ?',timeout:600000})}).then(r=>r.json()).then(console.log)"
```

```json
{ "status": "replied", "response": "Oui, vas-y." }
```

`node` plutôt que `curl` : sous Windows, `curl` peut abîmer les accents du corps JSON.

### Brancher Claude Code

Ajouter un bloc de ce genre dans `~/.claude/CLAUDE.md` (consignes globales) ou dans le `CLAUDE.md` d'un projet, avec les deux commandes ci-dessus :

```markdown
# Notifications Discord

API Claude Messager : https://messager.example.com (en-tête x-api-secret)

- Fin de tâche, commit, déploiement, erreur : POST /send (color info, success, warning ou error)
- Besoin d'une décision ou d'une info pour continuer : POST /ask, puis attendre la réponse
- /ask renvoie {"status":"replied","response":"..."} ou {"status":"timeout"}
- Toujours passer par node, jamais par curl
```

## Démarrer

Il faut **Node.js** et un **bot Discord** :

1. Créer une application sur le [portail développeur Discord](https://discord.com/developers/applications), onglet **Bot** : copier le jeton et activer **Message Content Intent** (sans lui, le bot ne lit pas le texte de vos réponses).
2. Inviter le bot sur le serveur avec les droits **Voir le salon**, **Envoyer des messages** et **Intégrer des liens**.
3. Activer le mode développeur de Discord pour copier l'identifiant du salon et le vôtre (clic droit, « Copier l'identifiant »).

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm start
```

L'API écoute sur le port `3847` par défaut. `GET /health` doit répondre `{"status":"ok", ...}` une fois le bot connecté.

### Avec Docker

```bash
docker build -t claude-messager .
```

```bash
docker run -d --env-file .env -p 3847:3847 claude-messager
```

L'image part de `node:24.22.1-bookworm-slim`, installe les dépendances de production avec `npm ci --omit=dev` et lance `node server.js`. Le `.env` n'est pas copié dans l'image (`.dockerignore`) : il se passe au lancement.

### Variables d'environnement

Modèle dans `.env.example`.

| Variable | Rôle |
|---|---|
| `DISCORD_TOKEN` | Jeton du bot Discord |
| `CHANNEL_ID` | Identifiant du salon où le bot poste et écoute les réponses |
| `USER_ID` | Identifiant Discord de la personne à mentionner, la seule dont les réponses comptent |
| `API_SECRET` | Secret attendu dans l'en-tête `x-api-secret`. À choisir long et aléatoire |
| `PORT` | Port d'écoute, `3847` par défaut |

## Bon à savoir

- **`API_SECRET` doit être défini.** Le serveur ne vérifie pas sa présence au démarrage : s'il manque, une requête sans en-tête passe le contrôle.
- **Une question à la fois.** Chaque `/ask` écoute le prochain message de `USER_ID` dans le salon. Deux questions en même temps reçoivent la même réponse, et n'importe quel message de votre part dans ce salon compte comme réponse.
- **Derrière un reverse proxy**, le délai de lecture doit dépasser le `timeout` de `/ask` : Nginx coupe par défaut au bout de 60 secondes (`proxy_read_timeout`).
- **Un jeton invalide arrête le processus** au démarrage : la connexion à Discord n'est pas rattrapée. En Docker, prévoir une politique de redémarrage.

## Comment c'est construit

<p align="center">
  <img src="docs/readme/stack.svg" alt="Stack : Node.js 24, Express 4, discord.js 14, dotenv, bot et embeds Discord, Docker" width="100%">
</p>

Un seul fichier serveur, sans base de données : l'état se limite au client Discord connecté et aux questions en attente.

| Fichier | Rôle |
|---|---|
| `server.js` | Tout le serveur : contrôle du secret, client Discord, routes `/send`, `/ask` et `/health` |
| `package.json` | Dépendances (`express`, `discord.js`, `dotenv`) et script `npm start` |
| `Dockerfile` | Image de production sur Node 24 |
| `.env.example` | Modèle des variables d'environnement |
| `docs/readme/` | Visuels de ce README et leur générateur (`build.mjs`, polices Geist embarquées) |

## Licence

Aucun fichier de licence n'est fourni dans ce dépôt pour le moment.

---

<p align="center">
  <sub>Conçu et développé par <a href="https://codealuxz.fr">Codealuxz</a>. Les visuels de ce README sont des illustrations générées par <code>node docs/readme/build.mjs</code>.</sub>
</p>
