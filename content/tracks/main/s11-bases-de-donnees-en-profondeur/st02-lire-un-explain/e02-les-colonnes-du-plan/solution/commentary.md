- `const` : une égalité sur une clé unique, résolue une fois pour toutes.
- `index` parcourt tout l'index : moins cher que `ALL` s'il est couvrant, mais ce n'est pas une recherche.
- Dans une jointure en boucles imbriquées, les lignes estimées se multiplient : un `ALL` sur la seconde table est
  le pire cas.
- `Using temporary` : MySQL range les groupes dans une table intermédiaire. Un index dans l'ordre du `GROUP BY`
  l'évite.
- 401 = 1 + 2 × 200 : deux requêtes par trajet. Deux requêtes groupées suffisent.
