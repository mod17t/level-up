- **`bezout`** : deux lignes `(r, u, v)` qui vérifient `r = a·u + b·v`. La suivante s'obtient en retirant `q`
  fois l'une de l'autre, ce qui conserve l'égalité. Quand le reste s'annule, la ligne précédente porte le PGCD.
- **`inverse_modulaire`** : réduire d'abord `a % m` (Python le rend positif, même pour `a` négatif), puis
  Bézout. Si `g = 1`, `a·u ≡ 1 (mod m)` et `u % m` ramène u entre 0 et m − 1. Pour `m = 1`, le résultat est 0, qui
  est bien « l'inverse » modulo 1 (tout est congru à tout).
- **`puissance_modulaire`** : invariant `resultat × base^e ≡ a^e_initial (mod m)`. Si le bit de poids faible
  vaut 1, on fait passer un facteur `base` dans `resultat` ; puis `base` est élevée au carré et `e` divisé par 2.
  Quand `e` vaut 0, `resultat` contient la réponse.
- `1 % m` plutôt que `1` : pour `m = 1`, le résultat doit valoir 0 même si l'exposant est nul.
