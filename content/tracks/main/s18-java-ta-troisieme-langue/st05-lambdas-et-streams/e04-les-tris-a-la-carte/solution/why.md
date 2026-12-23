Un tri compare les éléments deux à deux, environ n log n fois : pour cent mille puces, près de deux millions
de comparaisons. Relire et découper la description à chaque comparaison referait ce travail des millions de
fois pour un résultat toujours identique. En construisant le comparateur une seule fois, la description est
analysée une fois, les erreurs sont signalées **avant** de trier (même sur une liste vide, où aucune
comparaison n'aurait lieu), et chaque comparaison n'exécute plus que l'essentiel. C'est l'intérêt des
fonctions comme valeurs : on prépare un comportement, puis on le réutilise.
