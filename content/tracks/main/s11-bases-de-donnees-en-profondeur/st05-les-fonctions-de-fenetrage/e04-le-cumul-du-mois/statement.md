## Ticket FLO-1053 · Le cumul du mois

Le service financier suit les dépenses de carburant de chaque véhicule mois après mois. Affiche, pour chaque
véhicule et chaque mois où il a eu au moins un plein :

- `plate` ;
- `month` : le mois au format `2027-03` ;
- `month_cost` : la somme des `cost` du mois ;
- `year_to_date` : la somme des `cost` depuis le 1er janvier de la même année, mois courant compris.

Trie par `plate`, puis `month`.
