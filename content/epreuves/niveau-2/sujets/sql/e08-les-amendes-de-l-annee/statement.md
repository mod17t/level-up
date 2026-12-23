## Les amendes de l'année

Pour l'entretien annuel, la responsable veut le nombre d'amendes reçues **en 2026** par chaque conducteur, **y compris**
ceux qui n'en ont aucune cette année.

- Colonnes : `name`, `fines`.
- Tous les conducteurs, avec 0 s'ils n'ont aucune amende datée de 2026.
- Par nom.

```sql
drivers(id INT, name VARCHAR(40))
fines(id INT, driver_id INT, issued_on DATE, amount INT)
```
