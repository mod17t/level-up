- `ab` et `ba` ont la même somme (195) : toutes les anagrammes collisionnent, quelle que soit la capacité.
- `c` (99) tombe avec eux : 195 et 99 ont le même reste modulo 4 et modulo 8.
- Doubler la capacité déplace `e` (101 : case 1, puis case 5), mais ne sépare pas les clés dont les hachages sont
  **égaux**. Redimensionner ne corrige pas une mauvaise fonction de hachage.
