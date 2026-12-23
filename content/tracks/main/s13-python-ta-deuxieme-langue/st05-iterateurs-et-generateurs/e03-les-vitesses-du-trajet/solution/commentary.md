- `pairwise` fait le travail des paires consécutives, en un seul passage et sans copier le flux.
- `continue` saute les paires invalides ; `yield` donne chaque vitesse au moment où on la demande.
- `exces` réutilise `vitesses` et filtre avec une expression génératrice : aucune vitesse n'est calculée
  d'avance.
- `distance_totale` additionne un générateur : une seule lecture de l'entrée, mémoire constante. Elle ne
  réutilise pas `vitesses`, qui ignore certaines paires.
