---
title: Observer ses applications
level: 3
kind: conceptual
minutes: 7
summary: Des journaux structurés qu'on peut filtrer, des métriques qu'on peut agréger (avec des percentiles plutôt que des moyennes), et des alertes sur ce que vivent les utilisateurs.
seeAlso: [devops.deploiement, debogage.tracer-l-etat]
---
## Des journaux structurés

Une ligne de journal en texte libre se lit à l'œil ; une ligne en JSON se **filtre** :

```json
{"ts":"2027-03-14T10:00:02Z","level":"error","msg":"paiement refusé","request_id":"9f2c","route":"POST /payments","status":502,"duration_ms":1840}
```

- Un message fixe (« paiement refusé ») et les détails dans des champs : on compte les occurrences d'un message.
- Un **identifiant de requête** propagé dans toutes les lignes d'une même requête (et transmis aux services
  appelés) : on reconstitue son parcours.
- Les niveaux (`debug`, `info`, `warning`, `error`) ont un sens : `error` veut dire « quelqu'un doit regarder ».
- Jamais de mot de passe, de jeton ou de donnée personnelle inutile dans un journal.

## Des métriques

Un **compteur** ne fait que monter (requêtes, erreurs) ; une **jauge** monte et descend (connexions ouvertes) ;
un **histogramme** répartit des valeurs (durées). Pour une API, trois signaux suffisent à commencer : le débit,
le taux d'erreur, la durée (méthode RED).

La moyenne cache les lenteurs : 95 requêtes à 50 ms et 5 à 4 s donnent une moyenne de 247,5 ms, qui ne décrit
personne. On regarde les **percentiles** : le p95 est la durée sous laquelle passent 95 % des requêtes.

## Des alertes utiles

On alerte sur un **symptôme** vécu par les utilisateurs (taux d'erreur, lenteur), mesuré sur une fenêtre de
quelques minutes, avec un minimum de requêtes pour ne pas réveiller quelqu'un pour 1 erreur sur 2 requêtes. Une
alerte qui sonne pour rien finit ignorée. Chaque alerte renvoie vers une procédure : que regarder, que faire.
