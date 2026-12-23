- On garde la racine, on retire le dernier élément avec `array_pop` (O(1), et les cases restent numérotées sans trou),
  et on le met à la racine.
- Si le tas ne contenait qu'un élément, il n'y a plus rien à réorganiser : sans ce cas, on remettrait l'élément
  qu'on vient de retirer.
- La descente compare le nœud à ses **deux** enfants et échange avec le **plus petit**. Échanger avec le plus grand
  mettrait un parent plus grand que l'autre enfant : la règle serait violée un niveau plus haut.
- Chaque tour descend d'un niveau : O(log n).
