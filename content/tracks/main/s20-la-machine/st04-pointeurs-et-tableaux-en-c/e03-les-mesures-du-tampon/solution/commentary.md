- **`extremes`** part de la première mesure, la seule valeur de départ juste pour tout tableau. Partir de 0 échoue quand toutes les
  mesures sont négatives (ou toutes positives). Les résultats passent par deux variables locales : `*mini` et `*maxi` ne
  sont écrits qu'une fois, à la fin.
- **`inverser`** échange la case i avec la case n − 1 − i et s'arrête au milieu. Aller jusqu'à n échangerait chaque paire
  deux fois, et rien n'aurait changé. Avec 5 mesures, `n / 2` vaut 2 : celle du milieu reste en place. Quand n vaut 0, `n / 2`
  vaut 0 et `n - 1 - i` n'est jamais calculé.
- **`deplacer`** choisit le sens de la copie. Vers le début (`destination < source`), on copie dans l'ordre croissant :
  la case écrasée a déjà été lue. Vers la fin, dans l'ordre décroissant, pour la même raison.
- La boucle décroissante compte de n à 1 et utilise `i - 1` : avec un `size_t`, `i >= 0` est toujours vrai, et la boucle ne
  finirait pas.
- La bibliothèque du C propose les deux versions : `memmove` accepte les chevauchements, `memcpy` ne les accepte pas. Se
  tromper entre les deux est un bogue classique.
- Une version avec des pointeurs (`while (a < b)`) est tout aussi juste. Le code produit par gcc est presque le même : choisis
  l'écriture où tes limites se voient le mieux.
