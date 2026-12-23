- `array_shift` décale toutes les clés : chaque retrait coûte O(n), et vider la file coûte O(n²). Avec 200 000
  messages, cela fait des dizaines de milliards d'opérations élémentaires.
- `SplQueue` est une liste doublement chaînée : retirer la tête ne touche à rien d'autre, O(1).
- Pour un ordre selon une priorité, on prend un tas (`SplPriorityQueue`) : O(log n) par ajout ou retrait, contre
  O(n log n) pour un `sort` à chaque ajout.
