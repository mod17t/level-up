## Le pont avec l'étape précédente

Tu sais maintenant quel index devrait servir. Reste à vérifier que MySQL s'en sert vraiment : c'est le rôle
d'`EXPLAIN`. Placé devant un `SELECT`, il ne renvoie pas les lignes mais le **plan** : quelles tables, dans quel
ordre, avec quel index, et combien de lignes MySQL pense lire.

## Une ligne par table

```text
id select_type table    type  possible_keys key          rows   Extra
1  SIMPLE      trips    ALL   NULL          NULL         412000 Using where; Using filesort
1  SIMPLE      vehicles eq_ref PRIMARY      PRIMARY      1      NULL
```

- `type` dit comment la table est lue, du meilleur au pire : `const`, `eq_ref`, `ref`, `range`, `index`, `ALL`.
- `key` : l'index choisi. `NULL` veut dire aucun.
- `rows` : une **estimation** des lignes lues. Dans une jointure, les estimations se multiplient.
- `Extra` : des remarques séparées par des points-virgules. `Using index` est une bonne nouvelle (couvrant) ;
  `Using filesort` (un tri à part) et `Using temporary` (une table intermédiaire) sont des coûts.

## Les signaux d'alerte

1. `ALL` sur une grosse table.
2. `key` vide alors qu'un index existe sur la colonne filtrée. Si `possible_keys` vaut aussi `NULL`, la requête
   l'empêche (fonction ou calcul sur la colonne). Si `possible_keys` est rempli, MySQL l'a envisagé puis écarté
   (conversion de type, ou parcours complet jugé moins cher).
3. `Using filesort`, `Using temporary` sur beaucoup de lignes.
4. `DEPENDENT SUBQUERY` : une sous-requête qui dépend de la ligne courante, réexécutée pour chacune.

Avec MySQL 8, `EXPLAIN ANALYZE` exécute la requête et donne les temps réels de chaque étape.

## Ce qu'EXPLAIN ne voit pas

Une page qui fait une requête pour la liste des trajets, puis une requête par trajet pour son véhicule, puis une
pour son conducteur : 1 + 2N requêtes. Chacune est parfaite à l'EXPLAIN. C'est le problème **N+1**. On le
repère en comptant les requêtes, et on le corrige en collectant les identifiants distincts pour tout charger en
une requête `WHERE id IN (…)`.
