## Le pont avec l'étape précédente

Tu sais lire et écrire un échange HTTP. Concevoir une API, c'est choisir **quels** échanges proposer, pour que des
équipes qui ne te connaissent pas puissent s'en servir sans te demander, et sans se tromper.

## Les routes d'une ressource

| Opération | Route | Succès |
|---|---|---|
| lister | `GET /events/42/orders?status=paid&limit=20` | 200 |
| lire | `GET /orders/1043` | 200 |
| créer | `POST /orders` | 201 + `Location: /orders/1043` |
| remplacer | `PUT /orders/1043` | 200 |
| annuler | `DELETE /orders/1043` | 204 |

Des **noms** au pluriel, la hiérarchie dans le chemin, l'action dans la méthode. Quand une action ne se réduit pas
à une méthode, on la nomme comme une ressource : `POST /orders/1043/refunds`, et non `POST /refundOrder`.

Un chemin qui n'existe pas : 404. Un chemin qui existe, avec une méthode non prévue : 405, et l'en-tête `Allow`
liste les méthodes possibles. Un routeur range souvent les routes fixes (`/events/featured`) avant les routes à
paramètre (`/events/{id}`), pour que `featured` ne soit pas pris pour un identifiant.

## Les erreurs

Le client est un programme : il doit pouvoir **traiter** l'erreur. Toutes les erreurs suivent le même format,
*Problem Details* (RFC 9457), avec `Content-Type: application/problem+json` :

```json
{"type": "about:blank", "title": "Données invalides", "status": 422,
 "errors": {"quantity": "doit être entre 1 et 10"}}
```

Une erreur inattendue donne **500**, avec un titre générique et **rien d'autre** : ni message d'exception, ni
trace, ni requête SQL. Ces détails aident un attaquant ; ils vont dans le journal.

## La pagination

`?page=3&per_page=20` est simple, mais une commande créée pendant la lecture décale les pages : un élément est vu
deux fois, un autre jamais. Une pagination **par curseur** (`?after=1043`) repart du dernier élément vu.

## Faire évoluer sans casser

Une API publiée a des clients que tu ne contrôles pas : ils lisent les champs d'aujourd'hui. **Ajouter** un champ ne
gêne personne, car un client ignore ce qu'il ne connaît pas. **Retirer**, **renommer** ou **changer le type** d'un
champ casse tous ceux qui le lisent. Un tel changement passe donc par un nouveau champ ou une nouvelle version
(`/v2/…`, ou un en-tête), et l'ancienne forme reste servie pendant une période annoncée, le temps que chaque client
migre. On ne la retire qu'ensuite.

## Rejouer sans dupliquer

Le réseau coupe après l'envoi d'un `POST /orders` : la commande a-t-elle été créée ? Le client ne le sait pas. Il
envoie donc un en-tête `Idempotency-Key`, une valeur unique qu'il tire au sort pour **cette** opération :

- la première fois, le serveur exécute l'opération et garde la réponse, associée à la clé et à une empreinte du
  corps ;
- si la même clé revient avec le même corps, il renvoie la réponse gardée, sans rien refaire ;
- avec un corps différent, c'est une erreur du client ;
- les clés sont propres à chaque client, et expirent (24 h).
