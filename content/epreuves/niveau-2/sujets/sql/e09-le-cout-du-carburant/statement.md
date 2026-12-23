## Le coût du carburant

Le contrôleur de gestion veut le coût total des pleins de chaque véhicule qui en a fait au moins un.

- Colonnes : `plate`, `total_cents` (la somme des `cost_cents`).
- Seulement les véhicules ayant au moins un plein.
- Par total décroissant, puis par immatriculation.

```sql
vehicles(id INT, plate VARCHAR(12))
fuel_fills(id INT, vehicle_id INT, cost_cents INT)
```
