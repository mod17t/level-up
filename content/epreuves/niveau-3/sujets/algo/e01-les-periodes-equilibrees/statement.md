## Les périodes équilibrées

Un capteur de Vigie mesure, minute par minute, la **variation** du niveau d'une cuve de carburant (en litres :
positive quand on la remplit, négative quand on y puise). Pour repérer les fuites, l'équipe compte les périodes
**équilibrées** : des suites de minutes **consécutives** au bout desquelles le niveau est revenu exactement à sa
valeur du début, c'est-à-dire dont la somme des variations vaut 0.

- `Tank::balancedPeriods(array $deltas): int` reçoit les variations, minute par minute (des entiers, positifs,
  négatifs ou nuls).
- Elle renvoie le nombre de périodes équilibrées. Deux périodes sont différentes dès que leur première ou leur
  dernière minute diffère.
- Jusqu'à 200 000 minutes.

```php
Tank::balancedPeriods([3, -3, 3]);  // 2 : [3, -3] et [-3, 3]
Tank::balancedPeriods([0, 0]);      // 3 : chaque [0] seul, et [0, 0]
Tank::balancedPeriods([5, 2]);      // 0
```
