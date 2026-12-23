Le pipeline se termine quand son dernier job se termine, et ce job attend la fin de la chaîne la plus longue. Un
job hors de cette chaîne finit déjà avant elle : le raccourcir le fait attendre plus longtemps sans que la chaîne
avance plus vite. Seul un gain sur le chemin critique avance la fin, et seulement jusqu'à ce qu'un autre chemin
devienne le plus long.
