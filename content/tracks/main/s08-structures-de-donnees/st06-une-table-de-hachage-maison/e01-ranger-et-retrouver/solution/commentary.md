- Le calcul de la case est en O(1). Le coût réel est la longueur de la liste de cette case.
- Avec une bonne fonction de hachage et un facteur de charge bas, les listes ont en moyenne moins d'un élément :
  O(1). Si toutes les clés tombent dans la même case, on parcourt tout : O(n).
- Deux clés différentes peuvent tomber dans la même case : il faut comparer les clés, sinon on renverrait la valeur
  d'une autre clé.
- La case est le **reste** de la division du hachage par la capacité.
