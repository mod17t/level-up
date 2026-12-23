- `frequencesMin = Map.copyOf(frequencesMin)` réaffecte le **paramètre** du constructeur compact. Java remplit
  ensuite le champ avec cette copie : la map de l'appelant n'est jamais gardée.
- Cette seule ligne règle l'entrée **et** la sortie : la copie est non modifiable, l'accesseur écrit par Java peut
  donc la rendre telle quelle. Les clés (un enum) et les valeurs (`Integer`) sont immuables : la copie
  superficielle suffit.
- `avecFrequence` et `sansFrequence` travaillent sur une `HashMap` locale, que personne d'autre ne connaît. Elle est
  modifiable le temps de la méthode, puis le constructeur en fait une copie figée.
- `avecNom` donne la map telle quelle au constructeur. `Map.copyOf` reconnaît une map déjà non modifiable et la
  rend sans la recopier : les deux recettes partagent leur map, et c'est sans danger.
- Aucune des trois méthodes ne vérifie quoi que ce soit : tout passe par le constructeur, donc une recette
  invalide ne peut pas exister.
- Une autre solution juste copie les fréquences dans une `EnumMap`, puis l'enveloppe dans une vue non modifiable.
  La vue est alors sans danger, car la map qu'elle montre est une copie connue de la recette seule. Attention :
  `new EnumMap<>(map)` échoue sur une map vide ordinaire, car il ne peut pas deviner l'enum.
