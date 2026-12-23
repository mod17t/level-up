- **Le parcours** : en largeur, composante par composante, l'équipe d'un robot est la parité de sa distance à la
  racine. On garde aussi son **parent** dans l'arbre du parcours.
- **Le conflit** : une paire `(u, v)` dans la même équipe. Dans un parcours en largeur, deux voisins ont des
  distances qui diffèrent d'au plus 1 ; de même parité, elles sont égales. En remontant u et v d'un parent à la
  fois, on atteint donc l'ancêtre commun au même moment.
- **Le cycle** : u → … → ancêtre ← … ← v, puis l'arête (v, u). Avec deux branches de longueur h chacune, il a
  2h + 1 arêtes et 2h + 1 sommets, l'ancêtre n'étant compté qu'une fois : longueur impaire.
- Chaque robot entre une fois dans la file, chaque paire est regardée deux fois, et la remontée suit au plus
  deux chemins de l'arbre : O(n + m).
- Un parcours en profondeur récursif ferait le même travail, mais plante sur une longue chaîne de robots.
