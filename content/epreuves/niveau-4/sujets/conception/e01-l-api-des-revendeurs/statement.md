## Conception · L'API de réservation des revendeurs

Scène ouvre une API aux revendeurs : des agences et des comités d'entreprise qui réservent des places pour leurs
clients depuis leur propre logiciel. Tu conçois la partie « commandes » avant que l'équipe ne l'écrive.

Ce que l'on sait :

- un revendeur crée une commande (un spectacle, une séance, un nombre de places) et peut la consulter ensuite ;
- le logiciel des revendeurs tourne souvent sur des réseaux peu fiables, et réessaie automatiquement en cas de
  coupure ;
- chaque revendeur synchronise la liste de ses commandes toutes les 5 minutes, pendant que de nouvelles
  commandes arrivent ;
- une séance peut être complète au moment où la commande arrive.

Réponds aux questions : chacune est une décision de conception.
