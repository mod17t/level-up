## Ticket FLO-201 (2/2)

Pour préparer le planning de lundi, l'atelier veut les **cinq** prochaines révisions des véhicules **en service**.

### Critères d'acceptation

- Colonnes, dans l'ordre : `plate`, `next_service_at`.
- Seulement les véhicules au statut `active`.
- Les cinq dates de révision les plus proches (les dates passées d'abord : ce sont des retards).
- À date égale, par immatriculation.

### Schéma

```sql
vehicles(id INT, plate VARCHAR(12), model VARCHAR(30), status VARCHAR(12), mileage INT,
         next_service_at DATE, driver_id INT NULL)
```
