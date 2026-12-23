## Le pont avec la saison 4

À la saison 4, tu as vu qu'une recherche binaire dans un tableau trié coûte O(log n), et qu'il faut d'abord trier.
Un index est exactement cela, tenu à jour par la base : une copie triée de quelques colonnes, dans laquelle on
cherche par dichotomie.

## L'arbre

Un B-tree est un arbre très large (des centaines d'enfants par nœud) et donc très peu profond : trois ou quatre
niveaux pour des dizaines de millions de lignes, soit trois ou quatre lectures de pages pour trouver une valeur.
Les feuilles sont chaînées dans l'ordre : une fois la première valeur trouvée, les suivantes se lisent en
séquence. C'est ce qui rend les **plages** (`BETWEEN`, `>=`) efficaces.

Dans InnoDB, la table est rangée selon sa clé primaire. Un index secondaire sur `plate` contient
`(plate, id)` : il donne l'`id`, puis il faut aller chercher la ligne dans la table.

## L'index composite

Un index sur `(vehicle_id, recorded_at)` est trié par véhicule, puis par date. Comme un annuaire trié par nom
puis prénom, il sert **de gauche à droite** :

| Condition | Colonnes utilisées |
|---|---|
| `vehicle_id = 7` | 1 |
| `vehicle_id = 7 AND recorded_at >= '2027-01-01'` | 2 |
| `recorded_at >= '2027-01-01'` | 0 (pas de nom, pas de recherche par prénom) |
| `vehicle_id > 7 AND recorded_at = '2027-03-01'` | 1 : après une plage, les colonnes suivantes ne servent plus à chercher |

D'où la règle de construction : **les colonnes comparées par égalité d'abord, la colonne en plage ensuite**.

## Éviter le tri et la table

- Avec `WHERE vehicle_id = 7 ORDER BY recorded_at`, les lignes sortent de l'index déjà triées par date : pas de
  tri. Une colonne fixée par égalité peut aussi figurer dans l'`ORDER BY` sans gêner.
- Si toutes les colonnes dont la requête a besoin sont dans l'index (clé primaire comprise), MySQL ne lit pas la
  table : l'index est **couvrant**.

## Ce qui empêche l'index

L'arbre est trié sur la valeur brute. `WHERE YEAR(recorded_at) = 2027`, `WHERE odometer + 0 > 1000`,
`WHERE plate = 482` (une colonne texte comparée à un nombre) ou `LIKE '%482'` ne peuvent pas descendre dans
l'arbre. On réécrit la condition pour comparer la colonne nue.

Et chaque index a un coût : il ralentit chaque `INSERT` et `UPDATE`, et prend de la place. On crée ceux que les
requêtes réelles demandent.
