Avec sept arrêts, il y a 7! = 5040 ordres de passage, et chacun enchaîne huit déplacements : relancer un
Dijkstra pour chaque déplacement de chaque ordre ferait plus de 40 000 calculs d'itinéraire sur un réseau de
2500 carrefours. Or ces déplacements ne relient jamais que les mêmes huit points : le dépôt et les arrêts. Il
n'y a que 8 × 7 = 56 distances différentes, et un Dijkstra mené à son terme depuis un point les donne toutes
d'un coup.

On calcule donc huit Dijkstra, une fois, puis le backtracking ne manipule plus qu'une table de 8 × 8
nombres : essayer un ordre ne coûte plus que quelques additions, et l'élagage coupe les ordres qui dépassent
déjà la meilleure tournée. C'est la séparation classique entre un calcul coûteux qu'on fait une fois (les
distances) et une recherche combinatoire qu'on fait sur son résultat.
