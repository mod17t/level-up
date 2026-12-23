- `tapis` est le bit 1 (2) et `nuit` le bit 3 (8) : 10.
- `& ~` efface sans condition : un bit déjà à 0 le reste, aucune vérification n'est nécessaire.
- En Python, `&` passe avant `==` ; en PHP, C ou Java, c'est l'inverse. Les parenthèses rendent le code juste
  et lisible partout.
- `(s - 1) & m` parcourt exactement les `2^k - 1` sous-ensembles non vides d'un masque à `k` bits.
- `-1` a une infinité de bits à 1 : il faudrait refuser les masques négatifs ou trop grands à l'entrée, par
  exemple avec `0 <= m < 1 << len(DROITS)`.
