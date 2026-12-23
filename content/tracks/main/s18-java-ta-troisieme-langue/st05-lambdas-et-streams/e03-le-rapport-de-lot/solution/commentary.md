- `groupingBy` avec une fabrique d'`EnumMap` donne l'ordre de l'enum, et ne crée que les catégories
  rencontrées ; `averagingInt` calcule chaque moyenne en `double`.
- `identifiantsPremium` se lit comme la phrase de l'énoncé : garder, extraire, trier, assembler. `joining` sur
  un stream vide donne la chaîne vide.
- `plusEfficace` : la documentation de `max` ne promet rien sur les égalités. `reduce` garde la puce
  actuelle tant qu'une autre n'est pas **strictement** meilleure : c'est la première du lot qui l'emporte. Sur
  un lot vide, `reduce` renvoie `Optional.empty()`.
- `parPlaquette` regroupe avec une lambda qui extrait la plaquette, et `TreeMap::new` trie les clés.
- `distinct` puis `sorted(Comparator.reverseOrder())` : l'ordre des deux opérations ne change pas le
  résultat, mais `distinct` d'abord trie moins d'éléments. `toList()` renvoie une liste non modifiable.
