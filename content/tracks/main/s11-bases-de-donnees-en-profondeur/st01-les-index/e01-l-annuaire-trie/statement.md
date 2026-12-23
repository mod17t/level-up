## Exemple commenté : l'annuaire trié

La requête de la page « Relevés d'un véhicule » :

```sql
SELECT recorded_at, odometer
FROM readings
WHERE vehicle_id = 7 AND recorded_at >= '2027-01-01'
ORDER BY recorded_at
LIMIT 50;
```

Les index existants, créés au fil des plaintes : `(recorded_at, vehicle_id)`, `(odometer)` et `(vehicle_id)`.

- `(recorded_at, vehicle_id)` : la plage sur `recorded_at` vient en premier. MySQL parcourt toutes les entrées
  depuis le 1er janvier, tous véhicules confondus, et filtre `vehicle_id` en route : des millions d'entrées.
- `(odometer)` : aucune condition ne porte sur cette colonne.
- `(vehicle_id)` : trouve les 3 000 relevés du véhicule, mais il faut les trier par date avant de garder 50.

L'index choisi : `(vehicle_id, recorded_at, odometer)`. L'égalité d'abord, la plage ensuite : MySQL descend
directement au véhicule 7 à partir du 1er janvier, lit 50 entrées **déjà dans l'ordre**, et `odometer` étant dans
l'index, il ne lit même pas la table. Les deux index `(vehicle_id)` et `(recorded_at, vehicle_id)` deviennent
inutiles pour cette page.

Explique les choix.
