`groupby` ne regroupe que des éléments **consécutifs** : sur un flux où les robots s'entrelacent (une trame
de chaque robot par seconde), il faudrait d'abord trier par robot, donc lire tout le flux, ce qui est
impossible quand il ne finit pas, et coûteux sinon. Un dict d'état par robot traite chaque trame dès son
arrivée, quel que soit l'ordre d'entrelacement, avec une mémoire proportionnelle au nombre de robots. C'est
aussi ce qui permet d'alerter **en direct**, et non à la fin de la journée.
