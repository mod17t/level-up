- **`filter`** est le générateur le plus simple : il ne produit que ce qui passe le test.
- **`chunk`** accumule un paquet, le produit quand il est plein, puis repart d'un paquet vide. À la fin de la source,
  il reste peut-être un paquet incomplet : on le produit s'il n'est pas vide.
- **`take`** est le plus subtil. La version naïve compte **avant** de produire :

  ```php
  foreach ($items as $item) {
      if ($taken++ === $n) return;   // trop tard : l'élément n + 1 a déjà été demandé
      yield $item;
  }
  ```

  Le `foreach` demande l'élément suivant à la source **avant** que le test ne s'exécute : un élément de trop, qui
  peut être une requête réseau de trop ou une attente infinie. On teste donc juste **après** le `yield`, et
  `$n === 0` se traite avant toute boucle.
- Les vérifications de paramètres sont dans les générateurs : elles se déclenchent à la première itération, pas à
  l'appel. C'est le comportement normal des générateurs en PHP ; les tests itèrent pour le vérifier.
