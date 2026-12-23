- **Antisymétrie** : pour chaque couple `(x, y)` avec `x != y`, le couple retourné ne doit pas être présent.
- **Transitivité** : partir des couples présents, pas des triplets de E. Pour `(x, y)` dans R, chaque successeur
  `z` de `y` impose `(x, z)`. Avec un dict des successeurs, le coût est la somme, sur les couples, du nombre de
  successeurs : bien moins que n³.
- **Classes** : on vérifie d'abord les trois propriétés. Ensuite, la classe de `x` est simplement l'ensemble de
  ses partenaires ; on marque ses membres pour ne pas la recalculer depuis eux.
- **Fermeture** : `(x, z)` y figure exactement quand `z` est atteignable depuis `x` par au moins un couple. Un
  parcours en profondeur depuis chaque élément, avec une pile, la calcule en O(n × (n + m)).
- Attention : `(x, x)` n'est dans la fermeture que si `x` est sur un cycle. La fermeture transitive n'est pas
  réflexive d'office.
