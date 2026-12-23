## Les véhicules attribués

Pour la remise des clés, l'accueil veut la liste des conducteurs avec l'immatriculation du véhicule qui leur est attribué.

- Colonnes : `name`, `plate`.
- Seulement les véhicules attribués à un conducteur (`driver_id` renseigné), et les conducteurs qui en ont un.
- Un conducteur peut avoir plusieurs véhicules : une ligne par véhicule.
- Par nom, puis par immatriculation.

```sql
drivers(id INT, name VARCHAR(40))
vehicles(id INT, plate VARCHAR(12), driver_id INT NULL)
```
