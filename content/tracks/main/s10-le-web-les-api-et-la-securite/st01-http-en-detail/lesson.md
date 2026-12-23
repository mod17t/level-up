## Le pont avec la saison 6

À la saison 6, tu as écrit le calcul des prix de Scène. Ce calcul va maintenant être appelé à travers le réseau,
par l'application mobile et par des revendeurs. Tout ce qui entre et sort passera par HTTP, et tout ce qui entre
peut venir d'un attaquant.

## Le message

```
GET /events/42?lang=fr HTTP/1.1
Host: api.scene.example
Accept: application/json
If-None-Match: "a1b2c3"

```

- La **ligne de requête** : la méthode, la cible (chemin et chaîne de requête), la version.
- Les **en-têtes** : `Nom: valeur`, un par ligne. Le nom est insensible à la casse ; aucun espace n'est permis
  entre le nom et les deux-points.
- Une **ligne vide** : la fin des en-têtes.
- Le **corps**, s'il y en a un : exactement `Content-Length` octets.

Chaque ligne se termine par `\r\n`. La réponse a la même forme : `HTTP/1.1 200 OK`, des en-têtes, une ligne
vide, le corps.

## Méthodes et statuts

Une méthode **sûre** ne modifie rien (GET, HEAD). Une méthode **idempotente** peut être répétée sans changer le
résultat (GET, PUT, DELETE). Les clients et les proxys s'en servent : ils rejouent volontiers un GET après une
coupure, jamais un POST.

Les statuts que tu choisiras le plus souvent :

| Statut | Quand |
|---|---|
| 200 / 201 / 204 | lu ; créé (avec `Location`) ; fait, rien à renvoyer |
| 304 | ta copie est à jour |
| 400 | la requête elle-même est mal formée |
| 401 / 403 | non authentifié / authentifié mais pas autorisé |
| 404 / 405 | rien à cette adresse / méthode non permise ici (`Allow`) |
| 409 / 422 | conflit avec l'état actuel / données bien formées mais invalides |
| 429 | trop de requêtes (`Retry-After`) |

## Lire sans se faire piéger

Entre le client et ton code, il y a souvent un proxy, un répartiteur de charge, une passerelle. Si deux de ces
machines lisent la même requête **différemment**, un attaquant peut cacher une requête dans une autre : c'est le
*request smuggling*. La règle : tout ce qui est ambigu est refusé (400).

- deux `Content-Length` différents, ou une valeur qui n'est pas un entier ;
- `Content-Length` **et** `Transfer-Encoding` à la fois ;
- un espace entre le nom de l'en-tête et les deux-points ;
- un corps plus court que la longueur annoncée.

## Le cache conditionnel

Le serveur attache à une réponse un `ETag`, une empreinte de sa version. Le client la renvoie dans
`If-None-Match` ; si elle correspond toujours, le serveur répond **304** sans corps. `If-None-Match` peut contenir
plusieurs empreintes séparées par des virgules, ou `*`. Une empreinte préfixée par `W/` est dite **faible** :
pour un GET, on la compare sans ce préfixe.
