## Ticket ARE-43

Un tournoi à élimination directe accueille n'importe quel nombre d'équipes. Pour que les tours s'enchaînent,
le tableau compte un nombre de **places** égal à une puissance de 2 ; les places vides donnent des **exemptions** :
les équipes exemptées passent directement au deuxième tour.

La méthode `tours` est déjà écrite. Complète `Elimination` :

- **`exempts(int $equipes): int`** : le nombre d'équipes exemptées du premier tour, c'est-à-dire le nombre de
  places vides du tableau.
- **`enLice(int $equipes, int $tour): int`** : le nombre d'équipes encore en lice **au début** du tour numéro
  `$tour` (le premier tour porte le numéro 1). Un numéro de tour inférieur à 1 ou supérieur au nombre de tours
  lève une `InvalidArgumentException`.

Un tournoi compte au moins une équipe ; avec une seule équipe, il n'y a aucun tour.

### Exemple

```php
Elimination::tours(50);       // 6 : un tableau de 64 places
Elimination::exempts(50);     // 14
Elimination::enLice(50, 1);   // 50
Elimination::enLice(50, 2);   // 32 : 18 gagnants et 14 exemptés
Elimination::enLice(50, 6);   // 2 : la finale
```
