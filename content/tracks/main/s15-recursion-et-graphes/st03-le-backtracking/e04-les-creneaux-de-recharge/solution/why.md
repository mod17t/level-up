Vérifier une fois l'affectation complète revient à énumérer **toutes** les affectations possibles, puis à
jeter les mauvaises : pour dix robots et dix créneaux, 3,6 millions de candidates. Vérifier au moment du
placement coupe une branche dès son premier mauvais choix : si R1 et R2 sont en conflit et placés sur deux
créneaux voisins, aucun des milliers de prolongements de ce début n'est exploré.

Le résultat est le même (une contrainte violée au début l'est encore à la fin), mais le nombre de nœuds
visités chute, souvent de plusieurs ordres de grandeur. C'est tout l'intérêt du backtracking par rapport à
l'énumération brute : il ne construit que des débuts de solutions encore valides.
