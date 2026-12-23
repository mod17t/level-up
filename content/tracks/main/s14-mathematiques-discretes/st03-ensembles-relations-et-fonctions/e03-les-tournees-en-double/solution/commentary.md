- Une tournée de k arrêts s'écrit de 2k façons : k points de départ, dans un sens ou dans l'autre. La **plus
  petite** de ces écritures, dans l'ordre des tuples, ne dépend que de la tournée : c'est un représentant canonique.
- Deux tournées sont la même si et seulement si elles ont les mêmes 2k écritures, donc le même minimum ; deux
  tournées différentes n'ont aucune écriture en commun, donc des minimums différents.
- `regrouper` range chaque tournée dans un dict indexé par sa forme canonique : O(n) accès, plus le calcul des
  formes, O(n × k²) en tout. Comparer toutes les paires coûterait O(n²) tests.
- Les dicts gardent l'ordre d'insertion : les indices de chaque groupe sont déjà croissants ; il suffit de ranger
  les groupes par leur premier indice.
- Pour de très longues tournées, l'algorithme de Booth trouve la plus petite rotation en O(k) ; ici, k est petit.
