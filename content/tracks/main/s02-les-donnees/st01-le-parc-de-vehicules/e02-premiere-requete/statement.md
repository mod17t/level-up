## Ticket FLO-201 (1/2)

L'atelier veut la liste des véhicules **en service** qui ont **atteint** le seuil de révision de **30 000 km**.

### Critères d'acceptation

- Colonnes, dans l'ordre : `plate`, `model`, `mileage`.
- Seulement les véhicules au statut `active`.
- Kilométrage d'au moins 30 000 km.
- Du plus kilométré au moins kilométré ; à kilométrage égal, par immatriculation.

### Schéma

```sql
vehicles(id INT, plate VARCHAR(12), model VARCHAR(30), status VARCHAR(12), mileage INT,
         next_service_at DATE, driver_id INT NULL)
-- status : 'active', 'maintenance' ou 'sold'
```

La requête de départ affiche déjà les bonnes colonnes : à toi de filtrer et de trier.
