- Kruskal : `BC` (1), puis `CD` et `DE` (2, dans l'ordre des tuples), puis `AC` (3) qui rattache `A`. `AB` et
  `BD` relient des bornes déjà reliées : refusées. Total 1 + 2 + 2 + 3 = 8, quatre liaisons pour cinq bornes.
- Premier parcours depuis 0 : 0 → 1 → 2 → (0 déjà vu) → 3 → 4 → 5 → (3 déjà vu). 5 se termine en premier,
  puis 4, 3, 2, 1, 0. Le parcours depuis 6 ne trouve que 5, déjà vu : 6 se termine seul.
- Second parcours dans le graphe inversé, par fins décroissantes : 6 n'a aucune flèche entrante, il est seul.
  Depuis 0, on remonte vers 2 et 1. Depuis 3, vers 5 et 4 ; la flèche inversée vers 2 mène à une composante
  déjà trouvée.
- Le graphe condensé : `{6}` → `{3, 4, 5}` ← `{0, 1, 2}`. Deux sources, un puits : un robot qui entre dans
  `{3, 4, 5}` n'en ressort plus.
