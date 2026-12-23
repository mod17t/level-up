- `echantillon` est un réservoir : les `k` premiers éléments entrent d'office, puis l'élément d'indice `i`
  (le `i + 1`-ième) entre si `rng.randrange(i + 1)` tombe sous `k`, c'est-à-dire avec la probabilité
  `k / (i + 1)`, à la place de l'élément de la case tirée. Une seule lecture, `k` éléments en mémoire.
- `melanger` est Fisher-Yates sur une copie : pour `i` décroissant, la case `i` reçoit un élément tiré parmi
  les `i + 1` qui ne sont pas encore placés. `n!` suites de tirages équiprobables pour `n!` ordres, une suite
  par ordre.
- Tirer `j` dans tout le tableau à chaque fois donnerait `n^n` suites pour `n!` ordres : 27 pour 6 avec trois
  quais, certains ordres sortiraient 5 fois sur 27 et d'autres 4. Le test des vingt-quatre mille mélanges le
  détecte.
- Tous les tirages passent par `rng` : avec la même graine, les tests rejouent exactement les mêmes tirages.
