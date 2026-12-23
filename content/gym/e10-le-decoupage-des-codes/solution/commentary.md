**L'état** : `meilleur[i]`, le nombre minimal de segments pour reconstituer les `i` premiers caractères. Le
dernier segment d'un découpage de `code[:i]` est un segment connu qui termine en `i` ; ce qui le précède est un
découpage optimal de `code[:i - longueur]`. D'où `meilleur[i] = 1 + min(meilleur[i - longueur])` sur les
segments qui conviennent.

**Coût** : pour chaque position, au plus 20 longueurs à essayer (la longueur maximale d'un segment), chacune un
test dans un `set`. O(n × L × L) avec la découpe de la tranche, au lieu d'un nombre exponentiel de découpages.

**Le piège glouton** : prendre le plus long segment possible à chaque pas échoue sur `ABCD` avec `ABC`, `AB`,
`CD` : après `ABC`, il reste `D`, introuvable, alors que `AB` + `CD` convient. Seule la table examine toutes les
fins possibles.

**Pourquoi la recherche naïve explose** : sur `aaaa…`, chaque position offre vingt découpes, et les mêmes
sous-problèmes sont recalculés une infinité de fois. La table (ou la mémoïsation) les calcule une seule fois.
