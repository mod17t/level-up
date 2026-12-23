- `decaler(40)` renvoie `x -> x + 40` sans rien calculer. L'addition a lieu plus tard, une fois par mesure, quand
  `corriger` appelle `apply`.
- Dans l'ordre inversé, 3380 est d'abord plafonné (il ne change pas, 3380 est sous 3400), puis décalé : 3420. La mesure
  dépasse le plafond de l'appareil. `andThen` n'est pas interchangeable : l'ordre des corrections est une décision.
- Avec `null`, `correction.apply(m)` lève `NullPointerException`. Avec `x -> 0.0`, toutes les mesures deviennent 0 :
  zéro est neutre pour l'addition, pas pour la composition. La fonction neutre est l'identité.
- Chaque appel de `decaler` crée une nouvelle fonction avec son propre `ecart`. Ce paramètre n'est pas partagé.
- `decaler(40).andThen(plafonner(3400))` a le type `Function<Double, Double>`, comme ses deux morceaux. C'est ce qui
  permet de combiner sans fin : le résultat d'une combinaison se combine à son tour.
