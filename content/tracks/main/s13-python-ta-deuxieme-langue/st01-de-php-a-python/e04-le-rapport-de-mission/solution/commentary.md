- Une petite fonction `_lire` qui renvoie `None` pour une ligne invalide garde la boucle principale lisible :
  ignorer, lire, cumuler.
- `float(distance)` dans un `try` : c'est Python qui décide de ce qu'est un nombre. Attention, il accepte
  `"nan"` et `"inf"` ; `km >= 0` écarte `nan` (toute comparaison avec `nan` est fausse), `math.isfinite(km)`
  écarte `inf`.
- Le dict des statuts (`STATUTS`) relie le texte du journal au nom du compteur : pas de `if/elif` par statut.
- Le tri final `for r in sorted(totaux)` reconstruit un dict dans l'ordre des identifiants ; l'arrondi est
  fait **une fois**, à la fin, pas à chaque addition.
