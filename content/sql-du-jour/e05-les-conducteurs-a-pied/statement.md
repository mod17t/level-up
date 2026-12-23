## Les conducteurs à pied

Avant d'acheter de nouveaux véhicules, le gestionnaire veut savoir quels conducteurs n'ont **aucun** véhicule
attribué.

- Colonne : `name`.
- Les conducteurs qui n'apparaissent dans aucune ligne de `vehicles.driver_id`.
- Par nom.
- Certains véhicules n'ont pas de conducteur (`driver_id` à `NULL`).

```sql
drivers(id INT, name VARCHAR(40))
vehicles(id INT, plate VARCHAR(12), driver_id INT NULL)
```
