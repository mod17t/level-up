- **`victoiresNecessaires`** : avec v victoires, l'équipe a `points + 3v` points, et l'on veut `points + 3v ≥ objectif`,
  soit `3v ≥ manque`. Le plus petit entier est l'arrondi vers le haut de `manque / 3`, calculé en entiers. Deux
  vérifications encadrent ce calcul : un manque nul ou négatif (déjà qualifiée), et une réponse qui dépasse les
  matchs restants (mathématiquement juste, mais impossible en pratique).
- **`scoreDernierMatch`** : la moyenne contient une division, qu'on fait disparaître en multipliant les deux côtés
  par le nombre de matchs, `n + 1`, positif. L'inégalité devient `somme + s ≥ moyenne × (n + 1)`, et isoler s
  ne demande plus qu'une soustraction, sans arrondi ni virgule.
- Le `max(0, …)` traduit la contrainte « score positif ou nul » : si la moyenne est déjà assurée, le calcul donne un
  nombre négatif, qui n'est pas un score.
- Le test « un point de moins ne suffit plus » est la vérification du cours, écrite en code : la réponse est la
  **plus petite** qui marche.
