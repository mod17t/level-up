---
title: Concevoir une API REST
level: 3
kind: procedural
minutes: 7
summary: Des ressources nommées par des URL, des méthodes et des statuts utilisés pour leur sens, des erreurs structurées, une pagination stable et des écritures qu'on peut rejouer sans risque.
seeAlso: [conception.http]
---
## Des ressources, pas des actions

`/events/42/tickets`, `/orders/7` : des **noms** au pluriel, la hiérarchie dans le chemin. L'action est portée
par la méthode : `POST /orders` crée, `GET /orders/7` lit, `DELETE /orders/7` annule. Les filtres et la pagination
vont dans la chaîne de requête : `/orders?status=paid&limit=20`.

## Les réponses

- Création : **201** avec `Location: /orders/7` et la ressource créée.
- Méthode inconnue sur un chemin connu : **405** avec `Allow: GET, POST`. Chemin inconnu : **404**.
- Données invalides : **422**, avec le détail par champ.
- Une erreur suit toujours le même format. Le standard *Problem Details* (RFC 9457) :

```json
{"type": "https://scene.example/errors/validation", "title": "Données invalides", "status": 422,
 "errors": {"quantity": "doit être entre 1 et 10"}}
```

servi avec `Content-Type: application/problem+json`.

## La pagination

Par décalage (`?page=3`) : simple, mais une insertion pendant la lecture décale tout. Par **curseur**
(`?after=7f3a`) : le client reçoit un repère opaque vers le dernier élément vu, stable même si les données bougent.

## Les écritures rejouables

Un `POST` n'est pas idempotent : si la réponse se perd, le client ne sait pas si la commande a été créée. Le client
envoie un en-tête `Idempotency-Key` unique par opération ; le serveur garde la réponse associée et la renvoie telle
quelle si la même clé revient. La même clé avec un corps différent est une erreur du client (422).

## Faire évoluer sans casser

Ajouter un champ ne casse personne ; en retirer ou en renommer un, si. Les changements incompatibles passent par
une nouvelle version (`/v2/…` ou un en-tête), avec une période où les deux coexistent.
