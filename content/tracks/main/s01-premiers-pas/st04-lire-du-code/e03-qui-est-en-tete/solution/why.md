Parce que la valeur initiale d'un maximum doit être **plus petite que toute valeur possible**, y compris la plus
petite valeur réelle (0 ici). Avec 0, le cas « tout le monde à 0 » ne fait jamais entrer dans le `if`. Les bonnes
initialisations : `PHP_INT_MIN`, `null` avec un test explicite, ou le premier élément du tableau.
