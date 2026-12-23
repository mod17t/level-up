- Chaque pile garde, case par case, le maximum de tout ce qui est en dessous : il ne change jamais, puisqu'on
  n'ajoute et ne retire qu'au sommet. Le maximum de la file est celui des deux sommets.
- Le transfert recalcule les maximums de la pile de sortie à mesure qu'on la construit : le premier versé
  (le plus récent) est au fond, le plus ancien au sommet.
- Chaque valeur est enfilée une fois, transférée au plus une fois, défilée au plus une fois : `n` relevés
  coûtent O(n) au total, quelle que soit la taille de la fenêtre.
- `pics_glissants` n'a besoin que de la file : un relevé entre, le plus ancien sort quand la fenêtre déborde.
  La même idée avec une seule file à deux bouts (`deque`) donne une « file monotone ».
