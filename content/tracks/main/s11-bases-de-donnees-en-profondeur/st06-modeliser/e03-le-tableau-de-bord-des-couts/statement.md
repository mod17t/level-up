## Ticket FLO-1000 · Le tableau de bord des coûts

La direction veut les coûts **2027** de chaque véhicule en service. Le schéma :

- `agencies (id, name)` ;
- `vehicles (id, plate, agency_id, retired_on)` : `retired_on` est la date de sortie de la flotte, `NULL` si le
  véhicule roule encore ;
- `refuels (id, vehicle_id, filled_at, liters, cost)` : les pleins ;
- `repairs (id, vehicle_id, done_on, cost)` : les passages à l'atelier.

Un véhicule est **en service en 2027** s'il n'est pas sorti de la flotte avant le 1er janvier 2027. Pour chacun,
affiche :

| Colonne | Contenu |
|---|---|
| `agency` | le nom de son agence |
| `plate` | sa plaque |
| `fuel_cost` | la somme des pleins de 2027 (`0.00` s'il n'y en a pas) |
| `repair_cost` | la somme des réparations de 2027 (`0.00` s'il n'y en a pas) |
| `total_cost` | `fuel_cost + repair_cost` |
| `rank_in_agency` | son rang dans l'agence par `total_cost` décroissant ; des ex æquo ont le même rang, et le rang suivant saute (1, 1, 3) |
| `share_pct` | `100 × total_cost / total de l'agence`, arrondi à une décimale ; `0.0` si le total de l'agence est nul |

Le total de l'agence ne compte que les véhicules affichés. Trie par `agency`, puis `rank_in_agency`, puis
`plate`.

L'ancien export, qui joignait pleins et réparations dans une seule jointure, est dans le code de départ : il
donne des totaux faux.
