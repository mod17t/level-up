Au moment de la fusion, les deux moitiés sont triées. Si `droite[j] < gauche[i]`, alors `droite[j]` est aussi plus
petit que `gauche[i+1]`, `gauche[i+2]`…, qui sont tous au moins égaux à `gauche[i]` : une seule comparaison
établit `len(gauche) - i` paires inversées. Aucune n'est oubliée : chaque élément de gauche plus grand que
`droite[j]` est encore dans `gauche[i:]` quand `droite[j]` sort (les éléments déjà sortis sont ≤ `droite[j]`). Et
aucune n'est comptée deux fois : chaque paire « un à gauche, un à droite » n'est comptée qu'à la sortie de son
élément de droite. Les paires internes à chaque moitié sont comptées par les appels récursifs.
