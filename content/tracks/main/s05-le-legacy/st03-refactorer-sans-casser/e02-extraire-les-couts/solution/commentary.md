Chaque commentaire de l'ancienne version annonçait un bloc : chacun devient une méthode, dont le **nom** remplace le
commentaire. `build` ne fait plus qu'assembler : on le lit en trois lignes.

Points d'attention : la condition `<= 0` et l'arrondi suivent le bloc dans `fuelCost` ; `holdingMonths` reçoit
seulement les dates, pas tout le véhicule ; `insuranceCost` arrondit comme avant. Les tests cachés vérifient que
rien de tout cela n'a bougé.

Les méthodes sont désormais testables seules : le prochain ticket pourra corriger une brique sans toucher aux
autres.
