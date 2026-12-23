- `decouper` : une division et deux restes. Avec des puissances de deux, on peut aussi décaler et masquer : pour des lignes de 16 octets,
  `adresse >> 4` et `adresse & 15`. gcc le fait lui-même quand la taille est une constante ; ici elle est connue à l'exécution
  seulement, et le code reste plus clair avec `/` et `%`.
- Le numéro de bloc est gardé dans un `uint64_t`. Dans un `int`, les bits hauts seraient perdus, et deux adresses très éloignées
  auraient la même étiquette : de fausses touches, sans aucune erreur visible.
- `acceder` demande **les deux** : une ligne valide, et la bonne étiquette. Sur un défaut, on remplace sans rien demander à l'ancienne
  ligne : en correspondance directe, il n'y a pas de choix.
- `lire_zone` raisonne en numéros de bloc, pas en adresses. Le dernier octet est à `adresse + taille - 1` ; sans le `- 1`, une zone
  de 16 octets bien alignée compterait deux lignes. Avancer de 16 en 16 à partir de l'adresse de départ oublierait la seconde
  ligne d'une zone à cheval.
- Le `return 0` pour une zone vide n'est pas une politesse : `taille - 1` sur un `size_t` nul reboucle et donne un nombre énorme.
- Une adresse n'est jamais lue ici : ce ne sont que des nombres. Le simulateur accepte donc n'importe quelle adresse, même celles que ton
  programme n'aurait pas le droit de toucher.
