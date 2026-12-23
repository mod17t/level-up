- Quatre quais : feuilles `[5, 3, 7, 1]` en cases 4 à 7, puis `arbre[3] = 8`, `arbre[2] = 8`, `arbre[1] = 16`.
- `somme(1, 4)` : `g = 5` est impair, on prend la case 5 (le quai 1) ; `d = 8` est pair. On monte : `g = 3`,
  `d = 4` ; `d` est pair, `g` impair : on prend la case 3 (quais 2 et 3). Deux cases au lieu de trois quais.
- `modifier(2, 0)` met la case 6 à 0, puis recalcule les cases 3 et 1. La case 2 ne bouge pas.
- Cinq quais : la case 3 vaut `arbre[6] + arbre[7]`, soit les quais 1 et 2, et la case 2 regroupe même les
  quais 3, 4 et 0, qui ne sont pas consécutifs. La requête ne prend jamais un tel nœud : elle prend la case 5
  (quai 0) puis la case 3 (quais 1 et 2), et reste juste pour n'importe quel `n`.
