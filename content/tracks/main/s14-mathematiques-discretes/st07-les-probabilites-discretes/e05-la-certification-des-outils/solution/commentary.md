- **Inverse** : Euclide étendu, en tenant à jour le coefficient de `a` dans chaque reste. Si le PGCD vaut 1,
  `a·u ≡ 1 (mod m)` et `u % m` est l'inverse entre 0 et m − 1. Sinon le PGCD lui-même est la preuve : il
  divise `a` et `m`, donc divise `a·x − 1·(multiple de m)` pour tout x, et `a·x mod m` n'est jamais 1. Partir
  de `a % m` règle les `a` négatifs ou nuls (pgcd(0, m) = m > 1).
- **Vérificateur** : on ne refait pas la répartition, on contrôle la preuve. Pour les camps : la longueur, les
  valeurs, puis chaque paire. Pour la boucle : la longueur impaire, puis chaque pas, **y compris** du dernier
  robot au premier, dans un ensemble de paires rangées dans les deux sens. Chercher chaque pas dans la liste
  coûterait 10¹⁰ comparaisons ; l'ensemble rend chaque test O(1). Exiger des robots distincts refuserait des
  preuves justes (voir le pourquoi).
- **Probabilité** : l'univers compte 2ⁿ répartitions équiprobables. Dans un morceau d'un seul tenant sans cycle
  impair, le camp d'un robot fixe celui de tous les autres : exactement deux répartitions valides par morceau,
  y compris pour un robot isolé. Par la règle du produit, 2^c répartitions valides pour c morceaux, d'où
  2^c / 2ⁿ ; et 0 dès qu'un morceau contient un cycle impair. Le parcours se fait avec une pile, sans
  récursion.
