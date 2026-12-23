- `a = *p++` prend 10, puis p passe à `t[1]`. `b = *p` prend 20. `(*p)++` augmente la case, pas le pointeur : `t[1]`
  vaut 21, et `b`, qui est une copie, garde 20.
- `p = &t[3]` : `p - t` compte 3 éléments (et non 12 octets). `p[1]` est `t[4]`, `*(p - 1)` est `t[2]`.
- `doubler` change la case désignée : `t[3]` passe à 80 et `t[0]` à 20. `x++` n'avance que la copie locale de l'adresse :
  dans `main`, p désigne toujours `t[3]`.
- `d = c` copie les deux champs : `d.ici` garde l'adresse de `t[0]`, qui vaut maintenant 20. `avancer(&c, pas)` reçoit
  l'adresse de `c`, donc `c.ici` avance de deux éléments jusqu'à `t[2]`. `pas`, lui, est passé par valeur : le `pas = 0` de la
  fonction ne touche pas celui de `main`.
- `sizeof t` vaut 5 × 4 = 20, `sizeof p` vaut 8, `sizeof nom` vaut 6 : la taille réservée, pas la longueur du texte.
- Un zéro écrit dans `nom[1]` coupe la chaîne : `%s` s'arrête après « U ». Le « 2 » est toujours en mémoire, deux cases
  plus loin, et `nom + 2` est une chaîne valable.
