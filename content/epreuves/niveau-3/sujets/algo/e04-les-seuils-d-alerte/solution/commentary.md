**Trier une fois** : dans les relevés triés, ceux qui déclenchent l'alerte forment la **fin** du tableau, à partir de
la première position dont le relevé atteint le seuil. Leur nombre est `n − position`.

**Une recherche binaire par seuil** : cette position se trouve en O(log n) (la borne « première valeur ≥ seuil »).
Attention à l'égalité : un relevé égal au seuil compte.

**Des sommes cumulées depuis la fin** : `suffix[i]` est la somme des relevés à partir de i, calculée une fois en O(n).
La somme demandée est `suffix[position]`, sans reparcourir les relevés.

**Le coût** : O((n + q) log n), contre O(n × q) = 10¹⁰ opérations en reparcourant tous les relevés pour chaque seuil.
Les résultats suivent l'ordre des seuils reçus : on ne les trie pas.
