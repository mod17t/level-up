## Les créneaux réservés

Un véhicule de pool est réservé par plusieurs salariés dans la journée. Pour afficher son planning, fusionne les
réservations en **créneaux occupés** : des réservations qui se chevauchent **ou se touchent** forment un seul
créneau.

- `Slots::merge(array $bookings): array` reçoit des réservations `[start, end]` (minutes depuis minuit,
  `start < end`), dans un ordre quelconque.
- Elle renvoie les créneaux occupés `[start, end]`, triés, sans chevauchement ni contact entre eux.
- Jusqu'à 100 000 réservations.

```php
Slots::merge([[600, 660], [480, 540], [530, 570], [570, 590]]);
// [[480, 590], [600, 660]]
```
