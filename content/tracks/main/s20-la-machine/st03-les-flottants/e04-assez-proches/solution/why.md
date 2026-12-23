Parce que 0,000001 n'a de sens que pour une taille de nombres. Entre des courants de quelques milliardièmes d'ampère, tout
serait « proche » : 0,000000001 et 0,000000002, l'un le double de l'autre, passeraient pour égaux. Pour des nombres de
l'ordre de 10¹², deux `double` voisins sont déjà séparés de 0,0001 : la moindre erreur d'arrondi dépasserait la tolérance,
et il ne resterait que l'égalité exacte. La tolérance relative suit la taille des nombres, mais elle devient minuscule
près de zéro : on garde donc aussi une tolérance absolue, choisie d'après la mesure, par exemple la précision du capteur.
