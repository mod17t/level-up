---
title: HTTP en détail
level: 3
kind: conceptual
minutes: 7
summary: Une requête, c'est une ligne de commande, des en-têtes, une ligne vide et un corps ; la méthode et le statut portent un sens précis que clients, caches et proxys respectent.
seeAlso: [conception.api-rest, securite.failles-web]
---
## Le message

HTTP/1.1 est un protocole **texte** :

```
POST /orders HTTP/1.1
Host: scene.example
Content-Type: application/json
Content-Length: 25

{"event":42,"quantity":2}
```

Une ligne de requête (méthode, cible, version), des en-têtes `Nom: valeur` (noms insensibles à la casse), une
**ligne vide**, puis le corps, dont `Content-Length` donne la taille en octets. Les lignes se terminent par
`\r\n`. La réponse a la même forme, avec une ligne de statut : `HTTP/1.1 201 Created`.

## Les méthodes

| Méthode | Sûre | Idempotente | Usage |
|---|---|---|---|
| GET, HEAD | oui | oui | lire |
| PUT | non | oui | remplacer une ressource entière |
| DELETE | non | oui | supprimer |
| POST | non | non | créer, déclencher une action |
| PATCH | non | pas forcément | modifier en partie |

**Sûre** : ne modifie rien côté serveur. **Idempotente** : la répéter a le même effet qu'une seule fois. Un
client, un proxy, un navigateur peuvent rejouer une requête idempotente après une coupure réseau. PATCH n'est pas
tenu de l'être : tout dépend du document de modification. « Mettre `status` à `cancelled` » l'est, « ajouter 1 à
`quantity` » ne l'est pas ; comme rien ne le garantit, on ne rejoue pas un PATCH sans précaution.

## Les statuts

- **2xx** succès : 200 OK, 201 Created (avec `Location`), 204 No Content.
- **3xx** redirection : 301/308 définitive, 302/307 temporaire, 304 Not Modified.
- **4xx** erreur du client : 400 requête mal formée, 401 non authentifié, 403 authentifié mais interdit,
  404 introuvable, 405 méthode non permise (avec `Allow`), 409 conflit d'état, 422 données invalides,
  429 trop de requêtes.
- **5xx** erreur du serveur : 500, 502/503/504 côté infrastructure.

## Le cache et les requêtes conditionnelles

`Cache-Control: max-age=60` autorise une copie pendant 60 s ; `no-store` l'interdit (données personnelles).
`ETag` identifie une version de la ressource : le client renvoie `If-None-Match`, et le serveur répond **304**
sans corps si rien n'a changé. Pour les écritures, `If-Match` évite d'écraser la modification d'un autre (412 sinon).
