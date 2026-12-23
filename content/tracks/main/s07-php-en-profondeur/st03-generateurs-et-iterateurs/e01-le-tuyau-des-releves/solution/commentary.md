- La boucle demande une plaque à `speeding`, qui demande des lignes à `lines` **jusqu'à** trouver un excès. Après
  le troisième, le `break` arrête tout : le reste du fichier n'est jamais lu.
- Le générateur abandonné est détruit, ce qui exécute son `finally` : le fichier est fermé.
- `iterable` rend `speeding` testable avec un tableau de trois lignes, sans fichier.
