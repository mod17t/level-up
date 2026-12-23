## La plus longue tournée

Un utilitaire électrique enchaîne des trajets entre ses livraisons. Sa batterie couvre au plus `$range` km entre
deux recharges. Le gestionnaire veut savoir combien de trajets **consécutifs** il peut enchaîner au maximum sans
recharger.

- `Tour::longest(array $legs, int $range): int` reçoit les distances des trajets (km, entiers **positifs ou
  nuls**), dans l'ordre de la journée.
- Elle renvoie la longueur de la plus longue suite de trajets consécutifs dont la somme ne dépasse pas `$range`.
- Jusqu'à 200 000 trajets.

```php
Tour::longest([40, 10, 30, 80, 20, 20, 50], 100); // 3 : 40 + 10 + 30 = 80, ou 20 + 20 + 50 = 90
Tour::longest([120, 150], 100);                   // 0 : aucun trajet ne tient
```
