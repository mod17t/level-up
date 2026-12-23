- `fin[2]` (40) prolonge 30 : 2, précédent 0. `fin[3]` (20) prolonge 10 : 2, précédent 1. `fin[4]` (50)
  trouve d'abord 30 (1 + 1), puis 40 (2 + 1 = 3) ; 20 donne aussi 3, mais pas plus : le précédent reste 2.
- La reconstruction part du premier maximum (60, indice 6) et suit les précédents : 6, 4, 2, 0, soit
  `[30, 40, 50, 60]` une fois retourné.
- Dans `[50, 10, 20, 30, 20, 5]`, le dernier relevé ne termine qu'une sous-séquence de longueur 1 ; la
  meilleure (10, 20, 30) finit au milieu. D'où `max(fin)`.
