- Avec la **dernière** fusion, le morceau se coupe en `i..k` et `k + 1..j`, fusionnés chacun de leur côté avant :
  deux sous-problèmes du même type, plus courts, indépendants. La première fusion, elle, laisse une ligne où un
  lot fusionné côtoie des lots non fusionnés : ce n'est plus un intervalle de lots d'origine.
- Le poids de `i..j` est payé par la dernière fusion quel que soit `k` : il sort du `min`.
- Par longueur croissante, `cout[i][k]` et `cout[k + 1][j]` (plus courts) sont prêts. Ligne par ligne,
  `cout[k + 1][j]` appartient à une ligne qui n'est pas encore remplie.
- Le nombre d'essais est Σ (longueur − 1) × (n − longueur + 1), environ n³ / 6 : 150 lots donnent environ
  560 000 essais, une fraction de seconde.
- Le glouton se trompe : avec `[2, 2, 1, 2]`, il fusionne d'abord une paire de poids 3 (2 + 1), puis 2 + 3 et
  enfin 5 + 2 : 3 + 5 + 7 = 15. La table trouve 14 : 2 + 2 = 4 et 1 + 2 = 3, puis 4 + 3 = 7. La seule
  garantie est la comparaison de toutes les coupes.
