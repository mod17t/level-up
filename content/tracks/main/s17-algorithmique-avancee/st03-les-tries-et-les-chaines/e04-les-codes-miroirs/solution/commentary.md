- Une seule fonction préfixe sert les trois questions ; elle est O(n) même sur cent mille `z`.
- `bords` : le plus long bord est `pi[n - 1]` ; tout bord plus court est un bord de ce bord, donc la chaîne
  `pi[k - 1]` les donne tous, dans l'ordre décroissant.
- `periode` : `p` est une période exactement quand le préfixe et le suffixe de longueur `n - p` sont égaux,
  c'est-à-dire quand `n - p` est un bord (ou 0). La plus petite période vient du plus long bord : `n - pi[n - 1]`.
- `completer_en_miroir` : on fait glisser le code retourné le long du code, comme un motif sur un texte. À la
  fin, `k` est la longueur du plus long suffixe du code qui est aussi un préfixe du code retourné, donc un
  palindrome. Il reste à recopier à l'envers ce qui le précède.
- Pas de séparateur : les codes peuvent contenir n'importe quel caractère, y compris `#` ou `\0`. Quand `k`
  atteint la longueur du motif (le code est déjà un palindrome), on se replie sur son bord avant de lire un
  nouveau caractère.
