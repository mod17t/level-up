## Ticket ARE-41 · Les statistiques d'équipe

La fiche d'une équipe affiche des fractions simplifiées, des pourcentages et une note moyenne. La méthode `pgcd`
est déjà écrite. Complète les trois autres méthodes de `Statistiques` :

- **`simplifier(int $num, int $den): array`** : la fraction `$num/$den` sous sa forme la plus simple, en tableau
  `[numérateur, dénominateur]`. Le dénominateur renvoyé est toujours **positif** (le signe éventuel va au
  numérateur), et une fraction nulle s'écrit `[0, 1]`. Un dénominateur nul lève une `InvalidArgumentException`.
- **`pourcentage(int $partie, int $total): float`** : la part de `$partie` dans `$total`, en pourcentage,
  arrondie à **un** chiffre après la virgule. Un total nul donne `0.0`.
- **`moyennePonderee(array $valeurs, array $poids): float`** : la moyenne de `$valeurs[$i]` pondérée par
  `$poids[$i]`, arrondie à **deux** chiffres après la virgule. Si les deux tableaux n'ont pas la même taille, ou si
  la somme des poids n'est pas strictement positive : `InvalidArgumentException`.

### Exemple

```php
Statistiques::simplifier(18, 24);                   // [3, 4]
Statistiques::pourcentage(2, 3);                    // 66.7
Statistiques::moyennePonderee([10, 16], [1, 2]);    // 14.0
```
