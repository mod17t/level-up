## Le kilométrage par modèle

Le responsable achats compare l'usure des modèles. Il veut, pour chaque modèle, le kilométrage moyen des
véhicules **en service**.

- Colonnes, dans l'ordre : `model`, `vehicles` (nombre de véhicules en service), `avg_mileage` (moyenne arrondie
  à l'entier : `ROUND(…)`).
- Seulement les véhicules au statut `active`.
- Seulement les modèles qui ont **au moins deux** véhicules en service (une moyenne sur un seul n'apprend rien).
- Du kilométrage moyen le plus élevé au plus faible, puis par modèle.

```sql
vehicles(id INT, plate VARCHAR(12), model VARCHAR(30), status VARCHAR(12), mileage INT)
```
