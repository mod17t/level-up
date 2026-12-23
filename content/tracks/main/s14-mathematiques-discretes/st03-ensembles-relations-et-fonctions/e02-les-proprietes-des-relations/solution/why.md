Elle contient R : chaque successeur direct de x est atteint par le parcours depuis x. Elle est transitive : si z
est atteignable depuis x et w depuis z, alors w est atteignable depuis x en enchaînant les deux chemins. Elle
n'a aucun couple en trop : toute relation transitive T qui contient R contient chaque couple (x, z) avec z
atteignable depuis x, par récurrence sur la longueur du chemin (un couple de R est dans T, et si (x, y) est dans
T et (y, z) dans R, la transitivité de T donne (x, z)). C'est donc la plus petite relation transitive contenant
R, c'est-à-dire sa fermeture.
