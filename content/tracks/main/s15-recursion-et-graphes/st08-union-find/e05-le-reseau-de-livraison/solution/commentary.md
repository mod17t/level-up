- Le réseau garde ses tronçons tels quels et un ensemble de paires fermées (`frozenset`, sans ordre).
  `_graphe` en tire, à la demande, le graphe des tronçons ouverts, réduit au plus court tronçon par paire.
  Fermer ou rouvrir ne coûte rien ; chaque question part d'un graphe à jour.
- `secteurs` et `liaisons_a_construire` partagent union-find : on unit les extrémités de chaque tronçon
  ouvert, puis Kruskal ajoute les liaisons candidates dans l'ordre de coût (le tri de Python est stable, ce
  qui donne l'ordre de la liste à coût égal) en gardant celles qui relient deux groupes différents.
- `trajet` est le Dijkstra à clé composée de l'étape 7 ; arrêté à l'arrivée, ou mené à son terme pour donner
  toutes les distances d'un point.
- `tournee` calcule d'abord les distances entre le dépôt et chaque arrêt (huit Dijkstra au plus), puis essaie
  les ordres de passage par backtracking sur cette petite table. Les arrêts sont essayés dans l'ordre
  croissant, la comparaison est stricte, et l'élagage coupe toute branche déjà aussi longue que la meilleure :
  à égalité, le premier ordre trouvé est le plus petit.
- Les validations (longueur, paire inconnue, liaison hors réseau) sont faites à l'entrée, une fois.
