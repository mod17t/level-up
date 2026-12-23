- Une propriété statique vit dans la mémoire **de la requête**. À la fin de la page, tout est effacé : la page
  suivante refait la requête. Le profileur a raison.
- Le cache sert quand même **à l'intérieur** d'une page : quarante appels, une requête.
- Pour partager entre requêtes, il faut une mémoire qui leur survit : APCu (mémoire partagée du serveur), Redis, ou
  le cache HTTP. Avec ses propres problèmes : quand invalider ?
- OPcache met en cache le **code** compilé, pas les données. Le JIT accélère le calcul ; une page qui attend la
  base n'y gagne presque rien.
