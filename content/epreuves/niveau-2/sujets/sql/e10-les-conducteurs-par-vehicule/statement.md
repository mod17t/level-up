## Les conducteurs par véhicule

Pour l'assurance, le gestionnaire veut savoir combien de conducteurs **différents** ont pris chaque véhicule.

- Colonnes : `plate`, `drivers`.
- Un même conducteur qui fait plusieurs trajets avec le même véhicule compte une seule fois.
- Les trajets sans conducteur enregistré (`driver_id` à `NULL`) ne comptent pas.
- Tous les véhicules présents dans `trips`, par nombre décroissant, puis par immatriculation.

```sql
trips(id INT, plate VARCHAR(12), driver_id INT NULL)
```
