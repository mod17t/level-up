## Ticket FLO-207

> La liste des véhicules de pool est toujours vide, alors que le parc en compte plusieurs.

La requête actuelle est ci-contre. Corrige-la.

### Critères d'acceptation

- Colonnes, dans l'ordre : `plate`, `model`.
- Les véhicules **sans conducteur attitré** et **en service** (`active`) : un véhicule vendu ou à l'atelier ne
  peut pas être réservé.
- Triés par immatriculation.

### Schéma

```sql
vehicles(id INT, plate VARCHAR(12), model VARCHAR(30), status VARCHAR(12), mileage INT,
         next_service_at DATE, driver_id INT NULL)
```
