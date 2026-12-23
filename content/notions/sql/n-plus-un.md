---
title: Le problème N+1
level: 3
kind: conceptual
minutes: 5
summary: Une requête pour la liste, puis une par élément pour ses détails - invisible en développement, catastrophique en production ; on charge les détails en une requête groupée.
seeAlso: [sql.explain, sql.inner-join]
---
## Le symptôme

```php
$trips = $trips->recent(500);                    // 1 requête
foreach ($trips as $trip) {
    $vehicle = $vehicles->find($trip['vehicle_id']);   // + 500 requêtes
}
```

Chaque requête est rapide, mais 501 allers-retours vers la base font une page lente. Les ORM (Doctrine) le
produisent sans qu'on le voie, en chargeant une relation à la demande.

## Le remède

Charger en **une** requête tous les éléments nécessaires : collecter les identifiants distincts, puis
`WHERE id IN (…)`, et ranger le résultat dans un tableau indexé par id. Deux ou trois requêtes, quel que soit le
nombre de lignes. Une jointure fait aussi l'affaire quand on veut une seule requête.

Pour le repérer : compter les requêtes par page (barre de débogage de Symfony, journal des requêtes), et le
tester (« cette page fait au plus 3 requêtes »).
