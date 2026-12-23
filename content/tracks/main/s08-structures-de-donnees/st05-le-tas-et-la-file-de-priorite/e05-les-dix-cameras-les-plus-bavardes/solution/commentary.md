- Le tas garde au plus k candidates, et sa racine est la **moins bonne** d'entre elles : la caméra à éjecter si une
  meilleure arrive. Une seule fonction de comparaison définit « moins bonne » : moins d'événements, ou, à égalité,
  le nom qui vient le plus loin dans l'ordre alphabétique.
- Chaque caméra du flux coûte au plus un retrait et un ajout dans un tas de taille k : O(log k). Total O(n log k), et
  la mémoire ne contient que k paires.
- À la fin, on vide le tas (du moins bon au meilleur) et on inverse : k log k, négligeable.
- `(string) $name` : PHP transforme les clés numériques (`'42'`) en entiers ; sans conversion, `strcmp` recevrait un
  entier et le nom renvoyé ne serait plus une chaîne.
- Dans `SplHeap`, `compare($a, $b)` positif place `$a` au-dessus de `$b`. On y met la moins bonne en haut.
