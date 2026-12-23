Avec des coûts, les bords ne comptent plus des opérations mais leur prix : passer de `i` caractères à la
chaîne vide coûte `i` suppressions, donc `i × supprimer`, et la première ligne cumule de même des insertions.
Dans les cases intérieures, chaque `+ 1` devient le coût de l'opération qu'il représente, et un remplacement
cher n'est plus choisi quand une suppression suivie d'une insertion coûte moins : le minimum le découvre seul.

La remontée cherche, parmi les voisines, celle dont la valeur plus le coût de l'opération correspondante donne
exactement la valeur de la case. La diagonale explique un caractère gardé (coût 0) ou remplacé ; le haut, une
suppression ; la gauche, une insertion. Au moins une voisine convient toujours, puisque la case a été calculée
comme le minimum de ces trois sommes.
