- La table de l'exemple s'arrête sur la ligne `2 | −9 | 47` : le PGCD vaut 2, et `240 × (−9) + 46 × 47 = 2`.
  L'ordre du tuple est (g, u, v).
- 7 × 15 = 105 = 4 × 26 + 1 : 15 est l'inverse de 7 modulo 26 (pgcd(7, 26) = 1, il existe).
- Fermat (ou ici l'indication 3⁶ ≡ 1) ramène l'exposant à son reste modulo 6 : 3⁴ = 81 = 11 × 7 + 4.
- x ≡ 1 (mod 6) et x ≡ 4 (mod 10) : pgcd(6, 10) = 2, et 1 et 4 n'ont pas le même reste modulo 2. Aucun x ne
  convient : les bornes ne sont jamais synchronisées.
- La réduction ne change pas le résultat, car la multiplication est compatible avec les congruences ; sans elle,
  les nombres grandiraient jusqu'à des millions de chiffres.
