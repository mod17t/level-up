Un sommet **en cours** est sur le chemin actuel : on est parti de lui, et on ne l'a pas encore quitté. Un arc
qui y revient referme donc un chemin sur lui-même : de ce sommet, on est descendu jusqu'au sommet actuel, et
l'arc permet de remonter. C'est une boucle, par construction.

Un sommet **terminé**, au contraire, a été entièrement exploré : tout ce qu'on peut atteindre depuis lui a été
visité, et si une boucle passait par lui, elle aurait été trouvée à ce moment-là. Y arriver par un autre chemin
signifie seulement que deux chemins convergent (deux rues qui mènent à la même place), ce qui est permis dans un
réseau sans boucle. Un simple ensemble « vus » confond ces deux cas, d'où les trois états.
