- La dernière ligne de `gare` / `garde` : `e` contre `d` diffère, 1 + min(0, 1, 2) = 1 ; `e` contre `e` est égal,
  on recopie la diagonale, qui vaut 1.
- La remontée de `gare` vers `garde` garde `e`, puis trouve que la case vient de la gauche : insertion de `d`.
- `port` / `pont` : un seul remplacement au milieu.
- `ecole` / `colle` : le premier `e` doit être supprimé, puis un `l` inséré ; la remontée les trouve de la fin
  vers le début, d'où le retournement final.
