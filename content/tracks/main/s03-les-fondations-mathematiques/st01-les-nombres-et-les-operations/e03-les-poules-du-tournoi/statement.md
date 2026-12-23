## Ticket ARE-40

Le tableau de bord répartit les équipes inscrites en **poules** et attribue un **terrain** à chaque match.
Écris la classe `Repartition` :

- **`poules(int $equipes, int $taille): int`** : le nombre de poules nécessaires pour que chaque équipe en ait
  une, sachant qu'une poule compte **au plus** `$taille` équipes. Aucune équipe : aucune poule.
- **`derniere(int $equipes, int $taille): int`** : on remplit les poules dans l'ordre, chacune au maximum avant de
  passer à la suivante. Combien d'équipes compte la **dernière** poule ? Aucune équipe : `0`.
- **`terrain(int $match, int $terrains): int`** : les matchs sont numérotés à partir de 1 et les terrains de 1 à
  `$terrains`. Le match 1 va sur le terrain 1, le match 2 sur le terrain 2, et ainsi de suite ; après le dernier
  terrain, on recommence au terrain 1.

Une valeur impossible (taille ou nombre de terrains inférieur à 1, nombre d'équipes négatif, numéro de match
inférieur à 1) lève une `InvalidArgumentException`.

### Exemple

```php
Repartition::poules(17, 4);    // 5
Repartition::derniere(17, 4);  // 1 : quatre poules de 4, puis une poule d'une équipe
Repartition::terrain(1, 3);    // 1
Repartition::terrain(4, 3);    // 1 : terrains 1, 2, 3, puis de nouveau 1
```
