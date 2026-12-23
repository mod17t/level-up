- `try (Sonde sonde = banc.ouvrir(position))` rend la sonde à la sortie du bloc, que la mesure réussisse ou
  lève une exception. Si `ouvrir` échoue, aucune sonde n'a été réservée, et il n'y a rien à fermer : c'est
  exactement ce que fait le `try` avec ressources.
- Le `catch` multiple nomme les deux échecs prévus. Une autre exception (`NullPointerException`,
  `UnsupportedOperationException`…) n'est pas attrapée : elle remonte, **après** que la sonde a été rendue.
- Le `catch` est à l'intérieur de la boucle : un échec n'arrête que la position concernée.
- `LinkedHashMap` garde l'ordre des positions ; une `HashMap` les rendrait dans un ordre quelconque.
- Sans `try` avec ressources, il faudrait un `finally` qui ferme la sonde seulement si elle a été ouverte : plus
  long, et facile à rater.
