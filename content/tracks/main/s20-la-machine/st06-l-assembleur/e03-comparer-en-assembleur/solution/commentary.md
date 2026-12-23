- Le même moule trois fois : ranger une première réponse dans le registre du résultat, puis **sauter par-dessus** la
  correction quand elle est inutile. Le saut porte donc la condition contraire de celle que tu écrirais dans le `if`.
- En cas d'égalité, `jge` ou `jg` donnent le même résultat : les deux nombres sont égaux.
- `maximum_naturels` se distingue par deux détails. La **largeur** : on compare `edi` et `esi`. Comparer `rdi` et `rsi`
  mélangerait les nombres avec ce qui traîne dans la moitié haute. Le **saut** : `jae`, sans signe. Avec `jge`,
  4 000 000 000 perdrait contre 1, car ses 32 bits se lisent aussi −294 967 296.
- gcc, lui, éviterait les sauts : `cmp edi, esi`, puis une copie sous condition comme `cmovae`. C'est la même fonction. Le
  processeur parie d'avance sur le sens d'un saut, et perd du temps quand il se trompe ; une copie n'a pas de pari à faire.
