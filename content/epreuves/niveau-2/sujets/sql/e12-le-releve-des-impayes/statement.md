## Le relevé des impayés

Le service comptable envoie chaque mois le relevé des amendes **non payées**, avec le conducteur et le véhicule
concernés.

- Colonnes : `name` (le conducteur), `plate` (le véhicule), `amount`.
- Seulement les amendes dont `paid` vaut 0.
- Par montant décroissant, puis par numéro d'amende (`fines.id`) croissant.

```sql
drivers(id INT, name VARCHAR(40))
vehicles(id INT, plate VARCHAR(12))
fines(id INT, driver_id INT, vehicle_id INT, amount INT, paid TINYINT)
```
