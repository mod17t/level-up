- **Balises** : ce qui s'ouvre se ferme dans l'ordre inverse, une pile.
- **500 dernières positions** : un tampon circulaire, mémoire fixe et O(1) par ajout.
- **Données déjà triées, lecture seule** : la recherche binaire de la saison 4 suffit. Insérer des clés triées dans
  un ABR donnerait une liste.
- **La plus urgente d'abord** : un tas.
- **Cache LRU** : table + liste doublement chaînée.
- **Flux** (saison 7) : la mémoire suit ce que l'on garde.
- **PHPStan** (saison 7) : la clé peut manquer ; on la traite au lieu de masquer l'erreur. En PHP, `$a[$k]++` sur une
  clé absente émet un avertissement.
