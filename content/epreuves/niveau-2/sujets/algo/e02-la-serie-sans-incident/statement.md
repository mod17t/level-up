## La série sans incident

Le responsable sécurité veut afficher le record de jours consécutifs sans incident de l'année.

- `Safety::longestStreak(int $days, array $incidentDays): int` reçoit le nombre de jours de la période (numérotés de 1 à
  `$days`) et les numéros des jours où un incident a eu lieu, **dans le désordre**, avec d'éventuels **doublons**
  (plusieurs incidents le même jour).
- Elle renvoie la longueur de la plus longue suite de jours consécutifs sans aucun incident.
- Une période compte au plus 366 jours.

```php
Safety::longestStreak(10, [4, 8]); // 3 : les jours 1 à 3, ou 5 à 7
Safety::longestStreak(5, []);      // 5
```
