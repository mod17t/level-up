- L'ordre des colonnes décide de tout : égalité (`vehicle_id`), puis plage (`recorded_at`).
- Dans l'index, les relevés du véhicule 7 sont contigus et triés par date : la recherche, le tri et le `LIMIT`
  se font en lisant 50 entrées.
- `odometer` en dernière colonne rend l'index couvrant : l'`id` y est déjà (clé primaire), la table n'est pas lue.
- L'index `(vehicle_id)` seul devient un préfixe du nouveau : on peut le supprimer, il ne fait que ralentir les
  écritures.
