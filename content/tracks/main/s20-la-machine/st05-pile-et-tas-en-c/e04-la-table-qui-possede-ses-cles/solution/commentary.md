- **Trois sortes de blocs** : la table, son tableau de cases, et deux blocs par clé (le maillon et le texte). `maillon_creer` et
  `maillon_detruire` vont par paire : ce sont les seuls endroits où ces deux blocs naissent et meurent.
- **`maillon_creer` réussit entièrement ou ne laisse rien.** Si la copie du texte échoue, le maillon est rendu avant le `return`. Cet oubli ne
  se voit qu'en cas de panne : il survit donc des années dans de vrais programmes.
- **`table_mettre` cherche d'abord.** Une clé connue change de valeur sans aucune demande de mémoire. Une clé neuve demande ses blocs, et la
  table n'est modifiée qu'ensuite, quand plus rien ne peut échouer.
- **`chercher`** compare les contenus avec `strcmp`. Comparer les adresses marcherait dans un petit essai où l'on passe deux fois la même
  constante, et échouerait partout ailleurs.
- **`table_retirer`** relie d'abord le voisin de gauche (ou la case) au suivant, puis libère. Une variante élégante
  parcourt la liste avec un `struct maillon **` : l'adresse de la flèche à changer. Le premier maillon n'est alors plus un cas
  particulier.
- **`table_detruire`** note `suivant` avant de libérer le maillon. Les maillons d'abord, puis le tableau des cases, puis la table : on
  libère toujours ce qui est désigné avant ce qui le désigne.
- La table a un nombre fixe de cases : avec beaucoup plus de clés que de cases, les listes s'allongent. Le redimensionnement de la
  saison 8 déplacerait les maillons sans les recopier : il suffit de les raccrocher ailleurs.
