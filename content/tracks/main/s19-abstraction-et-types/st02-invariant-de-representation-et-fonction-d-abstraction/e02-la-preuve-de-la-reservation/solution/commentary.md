- L'hypothèse porte sur l'état **avant** l'appel. Supposer l'invariant après l'appel, c'est supposer ce qu'on veut démontrer.
- Le fait n° 1 vient de la boucle : elle n'a dépassé le créneau i − 1 que parce qu'il finit au plus tard au début de c. Si
  i = 0, il n'y a pas de créneau avant, et rien à démontrer de ce côté.
- À la sortie de la boucle, le créneau i finit après le début de c : c'est tout ce qu'on sait. Il peut très bien chevaucher
  c, et c'est justement ce que le `if` vérifie. Exemple : `[500, 560)` déjà réservé, et c = `[540, 600)`.
- Le refus est un vrai cas de la preuve : l'appelant peut attraper l'exception et continuer à se servir du planning. La
  liste n'ayant pas bougé, l'hypothèse suffit.
- Dans le second cas, seules deux paires sont nouvelles, et les faits n° 1 et n° 2 les couvrent. Toutes les autres sont
  couvertes par l'hypothèse. C'est la forme habituelle d'une hérédité : « ce qui est nouveau » puis « ce qui n'a pas changé ».
- La conclusion vaut pour **n'importe quel** planning permis, car la preuve n'a jamais utilisé un nombre précis. Réussir sur
  le planning du matin ne dirait rien des autres.
