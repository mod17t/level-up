## Le pont avec toute la saison

Les index, les plans, les transactions et les fenêtres travaillent sur un schéma. Un schéma mal découpé rend
tout plus difficile : des données recopiées qui divergent, des contraintes impossibles à poser, des requêtes qui
comptent deux fois.

## Un fait, un endroit

Le tableur historique de FlottO avait une ligne par plein, avec la plaque, le nom de l'agence et sa ville
recopiés à chaque fois. Le jour où l'agence de Lyon a déménagé, il a fallu modifier 4 000 lignes. Les formes
normales disent comment découper :

1. une valeur par case (pas de « 3,7,12 » dans une colonne) ;
2. dans une table à clé composée, chaque colonne dépend de **toute** la clé ;
3. aucune colonne ne dépend d'une autre colonne non clé : la ville dépend de l'agence, pas du plein.

Résultat : `agencies`, `vehicles (agency_id)`, `refuels (vehicle_id)`, `repairs (vehicle_id)`.

## Relations, types, contraintes

- Un à plusieurs : la clé étrangère du côté « plusieurs ». Plusieurs à plusieurs : une table d'association,
  qui peut porter ses propres colonnes (`since`, `until`).
- L'argent en `DECIMAL(10,2)` : `FLOAT` arrondit en binaire, et 0,1 + 0,2 n'y vaut pas 0,3.
- `NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK (liters > 0)` : la base refuse l'incohérence, même quand un script
  oublié écrit directement. Attention : MySQL n'applique `CHECK` que depuis la version 8.0.16 ; en 5.7, la
  contrainte est acceptée à la création de la table, puis ignorée.

## Le piège des deux tables de faits

Les pleins et les réparations dépendent tous deux du véhicule. Les joindre ensemble avant de sommer associe
chaque plein à chaque réparation : les totaux sont multipliés. On agrège **chaque** table de faits à part
(une CTE par table, groupée par véhicule), puis on joint les résultats, qui n'ont plus qu'une ligne par véhicule.

## Dénormaliser, en connaissance de cause

Recopier le kilométrage courant dans `vehicles` accélère une page lue sans arrêt. C'est acceptable si la règle de
mise à jour est tenue au même endroit, dans la même transaction que le relevé, et documentée.
