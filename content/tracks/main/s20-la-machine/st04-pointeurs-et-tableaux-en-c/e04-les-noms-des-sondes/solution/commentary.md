- **`longueur`** avance jusqu'au zéro. Elle coûte un parcours entier : l'appeler dans la condition d'une boucle
  (`i < longueur(s)`) la relance à chaque tour, et la boucle devient quadratique.
- **`copier`** garde une case pour le zéro : la condition `i + 1 < capacite` s'arrête une lettre plus tôt que
  `i < capacite`. Écrire `i < capacite - 1` serait faux si `capacite` valait 0, car `capacite - 1` serait énorme ; ici, ce cas est
  sorti dès la première ligne.
- Après la boucle, `source[i]` est le premier caractère non copié. S'il vaut zéro, tout a tenu : c'est exactement la valeur à
  rendre.
- **`comparer`** avance tant que les octets sont égaux **et** que le texte n'est pas fini. Sans le second contrôle, deux
  textes identiques feraient lire après leur zéro final. Il suffit de le tester sur `a` : si `*a` vaut zéro et `*b` est égal, `b`
  est fini aussi.
- « U1 » et « U12 » se départagent tout seuls : à l'indice 2, on compare 0 et `'2'`. Le zéro est le plus petit des octets, donc le
  plus court passe devant.
- La conversion en `unsigned char` est nécessaire : sans elle, « é » commence par un nombre négatif et passerait avant « z ».
- Dans la bibliothèque, `strlen` et `strcmp` font ce travail. `strncpy`, malgré son nom, n'est pas `copier` : elle ne pose pas de
  zéro final quand le texte est coupé.
