- **La preuve** : pour n = 0, la zone est la case du poteau, il n'y a rien à poser. Pour n ≥ 1, on coupe en
  quatre quarts de 2ⁿ⁻¹ × 2ⁿ⁻¹ ; un seul contient le poteau. On pose **une dalle au centre** qui couvre la case la
  plus centrale de chacun des trois autres quarts. Chaque quart a alors exactement une case « déjà prise », et
  l'hypothèse de récurrence le pave.
- La fonction est cette preuve, mot pour mot : le cas `cote == 1` est la base, les quatre appels sont
  l'hypothèse de récurrence, la dalle centrale est l'hérédité.
- Un **compteur partagé** donne un numéro unique à chaque dalle, quel que soit l'ordre des appels.
- La profondeur ne vaut que n (au plus 7) : la récursion est sans danger ici, contrairement aux recharges.
- Le nombre de dalles vaut (4ⁿ − 1) / 3 : la preuve démontre au passage que 4ⁿ − 1 est divisible par 3.
