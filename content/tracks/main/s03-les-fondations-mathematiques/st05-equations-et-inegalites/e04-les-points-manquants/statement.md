## Ticket ARE-44 · La course à la qualification

Une victoire rapporte **3 points**. Écris la classe `Objectif` :

- **`victoiresNecessaires(int $points, int $objectif, int $matchsRestants): ?int`** : le nombre minimal de
  victoires pour passer de `$points` à **au moins** `$objectif` points. Déjà atteint : `0`. Impossible avec les
  matchs qui restent : `null`.
- **`scoreDernierMatch(array $scores, int $moyenneVisee): int`** : une équipe a déjà marqué les scores
  `$scores` (entiers positifs ou nuls) et joue encore un match. Renvoie le plus petit score entier, positif ou
  nul, qui porte sa moyenne sur **tous** ses matchs, dernier compris, à au moins `$moyenneVisee`.

Des points, un nombre de matchs ou un score négatifs lèvent une `InvalidArgumentException`.

### Exemple

```php
Objectif::victoiresNecessaires(14, 25, 10);    // 4 : 3 victoires mènent à 23, 4 à 26
Objectif::victoiresNecessaires(14, 25, 3);     // null
Objectif::scoreDernierMatch([12, 9, 15], 13);  // 16 : (12 + 9 + 15 + 16) / 4 = 13
```
