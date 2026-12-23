## Ticket FLO-601 · Les trois erreurs du rapport

PHPStan, passé au niveau 8 sur `FleetReport` (ci-contre), affiche :

```
 ------ --------------------------------------------------------------------------
  Line   src/FleetReport.php
 ------ --------------------------------------------------------------------------
  9      Cannot access property $name on Driver|null.
  16     Method FleetReport::lastReading() should return int|null but returns
         int|false.
  25     Offset int|false might not exist on list<Vehicle>.
 ------ --------------------------------------------------------------------------
```

Corrige les trois méthodes pour que le rapport ne puisse plus planter ni se tromper :

- `driverName(Vehicle $v): string` : le nom du conducteur, ou `non attribué` s'il n'y en a pas ;
- `lastReading(Vehicle $v): ?int` : le relevé le plus récent, ou `null` si le véhicule n'en a aucun ;
- `findByPlate(array $vehicles, string $plate): ?Vehicle` : le véhicule qui porte cette plaque, ou `null`.

Fournis : `Driver` (propriété `name`) et `Vehicle` (propriétés `plate`, `driver` de type `?Driver`, et
`readings`, une liste d'entiers du plus ancien au plus récent).
