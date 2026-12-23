Mettre bout à bout, c'est changer la suite du dernier nœud de la première liste. Ce nœud est immuable : il en
faut donc un nouveau. Mais l'avant-dernier pointait vers l'ancien ; il lui faut aussi un remplaçant, et ainsi de
suite jusqu'au premier. Toute la première liste est recréée. La seconde, elle, ne change pas : aucun de ses nœuds
ne pointe vers ce qui le précède, elle ne « sait » pas qu'une autre liste passe par elle. On la réutilise telle
quelle, et ce partage est sûr parce que personne ne pourra jamais la modifier. Règle pratique : dans une liste
persistante, le coût d'une modification est le nombre de nœuds **avant** l'endroit modifié.
