- `abacaba` : les bords grandissent de 1 à chaque caractère qui prolonge le précédent (`a`, `ab`, `aba`) et
  retombent à 0 sur `c`.
- `aabaaab` : en position 5, le bord courant `aa` ne se prolonge pas par `a` (il faudrait `b`) ; on se
  replie sur le bord de `aa`, soit `a`, qui se prolonge en `aa` : 2. Puis `b` prolonge `aa` en `aab` : 3.
- Dans `aba#ababcabab`, `pi` vaut 3 aux positions 6 et 11 : les occurrences commencent en `6 - 6 = 0` et
  `11 - 6 = 5`.
- `abcabcab` a pour plus long bord `abcab` (5) : la période vaut 8 - 5 = 3, la chaîne répète `abc`.
- Le trie de `GARE`, `GAZ`, `GARAGE`, `GA` : `G`, `A` partagés, puis `R`, `E`, `Z`, `A`, `G`, `E` ; `GA`
  n'ajoute aucun nœud. Huit nœuds, et sous `GA` les enfants `R` et `Z`.
