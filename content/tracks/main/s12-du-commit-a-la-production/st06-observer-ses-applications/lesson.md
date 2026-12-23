## Le pont avec la saison 9

À la saison 9, tu traçais l'état d'un programme sur ta machine. En production, tu ne peux ni mettre de point
d'arrêt ni relancer : tu ne sais que ce que l'application a **écrit**. L'observabilité, c'est écrire ce qu'il
faut pour répondre demain à des questions qu'on ne connaît pas encore.

## Des journaux structurés

```json
{"ts":"2027-03-14T10:00:02Z","level":"error","msg":"paiement refusé","request_id":"9f2c","route":"POST /payments","status":502,"duration_ms":1840}
```

- Un **message fixe** et les détails dans des champs : on compte « paiement refusé » sans expression régulière.
- Un **identifiant de requête**, ajouté une fois au début de la requête et présent dans chaque ligne : on
  retrouve tout ce qu'une requête a fait.
- L'heure en UTC, au format ISO 8601.
- Jamais de mot de passe, de jeton, d'en-tête `Authorization` : un journal est lu par beaucoup de monde et gardé
  longtemps. On masque par nom de champ, y compris dans les tableaux imbriqués.

## Des métriques : débit, erreurs, durée

Pour une API, trois signaux par route : combien de requêtes, quelle part en erreur serveur (5xx ; un 404 est
une erreur du client), combien de temps.

La durée ne se résume pas par une moyenne. 95 requêtes à 50 ms et 5 à 4 s : moyenne 247,5 ms. Personne n'a attendu
247,5 ms. On trie les durées et on lit des **percentiles**. Au rang le plus proche : le p95 de `n` valeurs triées
est celle de rang `ceil(0,95 × n)`. Le p50 est la médiane, le p95 et le p99 montrent la queue lente, celle qui
fait fuir les clients.

## Des alertes utiles

Une bonne alerte :

- porte sur un **symptôme** visible par les utilisateurs (taux d'erreur, p95), pas sur une cause supposée (CPU) ;
- est mesurée sur une **fenêtre** (les 5 dernières minutes) pour ignorer un pic isolé ;
- exige un **volume minimal** : 1 erreur sur 2 requêtes la nuit n'est pas un incident ;
- renvoie vers une procédure : que regarder, que faire.

Une alerte qui sonne pour rien finit coupée, et celle qui aurait compté sonne dans le vide.
