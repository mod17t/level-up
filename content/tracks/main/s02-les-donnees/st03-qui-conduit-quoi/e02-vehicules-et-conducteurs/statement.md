## Ticket FLO-211

Sur la fiche « Parc », afficher pour chaque **véhicule en service** le **nom** de son conducteur attitré.

### Critères d'acceptation

- Colonnes, dans l'ordre : `plate`, `model`, `last_name`, `first_name`.
- Seulement les véhicules au statut `active` (le statut du conducteur n'entre pas en compte).
- Les véhicules de pool (sans conducteur attitré) n'apparaissent pas.
- Tri par nom, puis par prénom, puis par immatriculation.

### Schéma

```sql
vehicles(id INT, plate VARCHAR(12), model VARCHAR(30), status VARCHAR(12), mileage INT,
         next_service_at DATE, driver_id INT NULL)          -- driver_id → drivers.id
drivers(id INT, last_name VARCHAR(40), first_name VARCHAR(40), status VARCHAR(12))
```
