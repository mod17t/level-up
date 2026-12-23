- `if not releves:` en tête évite la division par zéro, qui lèverait `ZeroDivisionError` (PHP renverrait une
  erreur fatale ou `INF` selon la version).
- `0 <= charge <= 100` : Python enchaîne les comparaisons, comme en mathématiques ; c'est
  `0 <= charge and charge <= 100`.
- Un `set` retire les doublons au fil de l'eau, `sorted` le transforme en liste triée à la fin.
- On vérifie **toutes** les charges avant de renvoyer quoi que ce soit : une exception au milieu de la boucle
  interrompt la fonction, aucun rapport partiel ne sort.
