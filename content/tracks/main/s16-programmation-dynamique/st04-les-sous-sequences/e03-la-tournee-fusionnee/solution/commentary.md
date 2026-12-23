- `portion_commune` : `courante[j]` est la longueur de la portion commune qui se termine en `a[i - 1]` et
  `b[j - 1]`, 0 dès que les éléments diffèrent. Deux lignes suffisent. On ne remplace la meilleure que si la
  nouvelle est **strictement** plus longue, et la boucle sur `i` avance dans `a` : à égalité, la première
  trouvée, qui finit le plus tôt dans `a`, donc commence le plus tôt, est gardée.
- `tournee_fusionnee` : la même remontée que `parcours_commun`, mais chaque pas ajoute un carrefour. Un
  carrefour commun n'est ajouté qu'une fois ; en montant, on ajoute celui de `a` qu'on laisse ; à gauche,
  celui de `b`. Quand un indice atteint 0, le début de l'autre tournée reste à ajouter.
- La longueur obtenue est `len(a) + len(b) - lcs` : on ne peut pas faire mieux, puisque deux carrefours ne
  peuvent être partagés que s'ils forment une sous-séquence commune.
