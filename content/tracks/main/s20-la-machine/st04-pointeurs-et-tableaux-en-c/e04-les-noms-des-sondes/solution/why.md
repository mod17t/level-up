Elle ne le peut pas. `destination` n'est qu'une adresse : `sizeof destination` vaut 8, la taille du pointeur, quel que soit
le tableau. Rien, dans la mémoire, ne dit où il finit. `longueur(destination)` ne convient pas non plus : elle
cherche un zéro, qui n'existe peut-être pas encore, et sortirait du tableau. Seul l'appelant, qui a déclaré le tableau,
connaît sa taille. Des fonctions anciennes comme `strcpy` ne la demandent pas : elles copient jusqu'au bout et écrasent la suite,
ce qui a causé d'innombrables failles de sécurité.
