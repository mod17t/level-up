- Seules les fractions dont le dénominateur est une puissance de 2 sont exactes en binaire.
- `0.1f` est le `float` le plus proche de 0,1 ; `0.1` est le `double` le plus proche. Mélangés, le `float` devient un
  `double`.
- Chaque opération rend le flottant le plus proche du résultat exact ; à égale distance, celui dont le dernier bit est 0.
- L'écart entre deux `float` voisins est de 2 à partir de 2²⁴, et de 8 vers cent millions.
- Avec NaN, toute comparaison est fausse, sauf `!=`. Infini − infini vaut NaN.
- `%.1f` affiche un chiffre après le point.
