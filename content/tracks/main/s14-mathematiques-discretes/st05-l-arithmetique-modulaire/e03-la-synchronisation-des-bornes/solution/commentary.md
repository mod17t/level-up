- On garde une congruence **cumulée** `x (mod M)` qui résume toutes celles déjà vues, en partant de `0 (mod 1)`
  (tout entier convient).
- Pour ajouter `r (mod m)` : les solutions de la cumulée sont `x + M·t`, et il faut `M·t ≡ r − x (mod m)`. Avec
  `g = pgcd(M, m)`, il n'y a de solution que si g divise `r − x`. On divise alors tout par g : `M/g` est premier
  avec `m/g`, son inverse vient de Bézout, et `t` est unique modulo `m/g`.
- La nouvelle cumulée est `x + M·t (mod ppcm(M, m))`, avec `ppcm = M / g × m` (diviser d'abord garde les nombres
  plus petits).
- `u` vérifie `M·u ≡ g (mod m)`, donc `(M/g)·u ≡ 1 (mod m/g)` : c'est bien l'inverse cherché.
- `% M` à chaque étape ramène x entre 0 et M − 1, ce qui donne directement la plus petite solution positive et
  traite les restes négatifs.
