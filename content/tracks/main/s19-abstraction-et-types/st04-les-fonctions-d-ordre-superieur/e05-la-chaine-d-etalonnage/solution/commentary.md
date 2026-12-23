- `enchainer` est une **réduction dont les éléments sont des fonctions**. L'opération est `andThen`, qui est associative,
  et son élément neutre est l'identité : la liste vide n'a pas besoin d'un cas à part. Avec un stream, la méthode
  tient en une ligne : `corrections.stream().reduce(Function.identity(), Function::andThen)`.
- La liste est parcourue à la **fabrication**. La chaîne obtenue garde les fonctions, pas la liste : la modifier ensuite
  n'a plus d'effet. L'autre écriture, `mesure -> { for (var c : corrections) … }`, lit la liste à chaque appel : il faut
  alors en garder une copie avec `List.copyOf`. Cette version a un avantage : elle supporte une chaîne de cent mille
  corrections, là où autant d'`andThen` emboîtés débordent la pile.
- `si` teste la mesure que **cette** correction reçoit. Placée en troisième position d'une chaîne, elle voit le résultat des
  deux premières, pas la mesure brute.
- `repeter` se ramène à `enchainer` : `Collections.nCopies(3, c)` est la liste `[c, c, c]`. Une boucle qui compose `fois`
  fois convient aussi.
- `etapes` est une réduction qui garde toutes ses valeurs intermédiaires. Ses variables locales sont modifiables, mais
  elles naissent à chaque appel. Dans une fonction renvoyée, une variable gardée d'un appel au suivant ferait dépendre une
  mesure des précédentes.
