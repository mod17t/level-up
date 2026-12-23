Le premier appel lance les autres, puis **attend** leur retour : sa ligne est écrite après les deux appels
récursifs. Il ne peut fusionner qu'une fois ses deux moitiés triées, c'est-à-dire une fois que tous les appels en
dessous de lui sont terminés. Les appels se terminent dans l'ordre inverse de leur empilement sur chaque branche :
le plus ancien, le niveau 0, se termine en dernier. C'est la pile d'appels de l'étape 1, vue au moment de la
remontée.
