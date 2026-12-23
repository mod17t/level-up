- L'état est la position `i` dans l'étiquette : ce qu'il reste à lire est `etiquette[i:]`, et les codes ne
  changent pas. Il y a donc `n + 1` états, chacun essayant au plus une longueur de code par longueur
  différente.
- `lectures` additionne les lectures de la suite pour chaque premier code possible ; la fin d'étiquette
  compte pour une lecture.
- `lecture_la_plus_courte` renvoie des tuples, hachables et comparables : `(len(candidat), candidat)` trie
  d'abord par nombre de codes, puis par ordre des listes. `None` marque une suite illisible, `()` une suite
  vide, déjà lue.
- La meilleure lecture depuis `i` commence par un code puis continue par la meilleure lecture de la suite :
  deux candidats qui commencent par le même code se départagent exactement comme leurs suites.
