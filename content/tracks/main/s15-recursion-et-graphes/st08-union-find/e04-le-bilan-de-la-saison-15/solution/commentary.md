- Chaque outil répond à une forme de question : « en combien d'étapes » (largeur), « en combien de mètres »
  (Dijkstra), « est-ce relié » (profondeur, union-find), « dans quel ordre » (tri topologique), « quelles
  combinaisons » (backtracking).
- Les erreurs typiques sont aussi des signatures : une solution vide trahit une copie oubliée, un
  `RecursionError` une structure trop profonde pour la pile d'appels.
- Kruskal combine un glouton (le moins cher d'abord) et union-find (refuser ce qui ne relie rien de nouveau).
