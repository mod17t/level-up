## Ticket VOL-1534 · Les codes miroirs

Les codes de tri sont lus par des scanners placés des deux côtés du tapis : un code qui se lit pareil dans
les deux sens (un palindrome) évite les erreurs de lecture. Les codes contiennent aussi des motifs qui se
répètent, que l'équipe veut repérer. Dans `codes.py`, écris :

- **`bords(code)`** : les longueurs de tous les bords du code (les préfixes propres et non vides qui sont aussi
  suffixes), de la plus grande à la plus petite. `bords("abacaba")` vaut `[3, 1]`.
- **`periode(code)`** : le plus petit entier `p >= 1` tel que `code[i] == code[i + p]` pour tout `i` où les
  deux existent. `periode("abcabca")` vaut 3, `periode("abcd")` vaut 4. `ValueError` pour un code vide.
- **`completer_en_miroir(code)`** : le plus court palindrome qui commence par `code`, obtenu en ajoutant des
  caractères à la fin. `completer_en_miroir("tapis")` vaut `"tapisipat"`, `completer_en_miroir("radar")` vaut
  `"radar"`.

Les codes peuvent contenir n'importe quel caractère et dépasser cent mille caractères, y compris de longues
répétitions du même caractère.
