- **`hash`** applique FNV-1a octet par octet ; `& 0xFFFFFFFF` garde 32 bits après chaque multiplication (le produit
  tient dans un entier PHP de 64 bits, pas plus).
- **Chaque case** est une liste de paires `[clé, valeur]`. Toutes les opérations commencent par la même chose :
  calculer la case, puis parcourir sa liste en comparant les clés avec `===` (`'1'` et `'01'` sont différentes).
- **`set`** remplace si la clé existe (sans changer la taille), sinon ajoute, puis vérifie le facteur de charge.
- **`grow`** crée deux fois plus de cases et range de nouveau chaque paire : sa case dépend de la capacité, on ne
  peut pas recopier les listes telles quelles.
- **`has`** est distinct de `get` parce qu'une valeur peut valoir `null`.
- Avec FNV-1a et un facteur de charge sous 0,75, les cases restent très courtes : le test de volume en vérifie la
  plus longue.
