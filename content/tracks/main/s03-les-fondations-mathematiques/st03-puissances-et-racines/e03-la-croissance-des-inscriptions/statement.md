## Ticket ARE-42

Un tournoi en ligne voit ses inscriptions **doubler chaque jour**. Écris la classe `Croissance` :

- **`jours(int $depart, int $objectif): int`** : le nombre minimal de jours au bout desquels les inscriptions,
  `$depart` le premier jour puis doublées chaque jour, **atteignent ou dépassent** `$objectif`. Si l'objectif est
  déjà atteint au départ : `0`. Un départ inférieur à 1 lève une `InvalidArgumentException`.
- **`cote(int $joueurs): int`** : les joueurs sont placés sur une grille **carrée**. Renvoie le côté de la plus
  petite grille carrée qui a au moins une case par joueur, c'est-à-dire le plus petit entier `c` tel que
  `c × c ≥ $joueurs`. Aucun joueur : `0`. Un nombre de joueurs négatif lève une `InvalidArgumentException`.

Les objectifs et les nombres de joueurs vont jusqu'à 10¹⁸, et la réponse doit être **exacte**.

### Exemple

```php
Croissance::jours(3, 3000);   // 10 : 3 × 2¹⁰ = 3 072, alors que 3 × 2⁹ = 1 536
Croissance::cote(50);         // 8 : 7 × 7 = 49 cases ne suffisent pas
Croissance::cote(49);         // 7
```
