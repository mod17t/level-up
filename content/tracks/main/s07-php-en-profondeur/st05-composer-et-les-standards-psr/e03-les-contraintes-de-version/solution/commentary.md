L'idée clé : **chaque contrainte est un intervalle** `[bas, haut[`. Une fois les deux bornes calculées, la
vérification tient en une ligne, car PHP compare les tableaux de même taille élément par élément :
`[1, 10, 0] > [1, 9, 9]`. Comparer les chaînes (`'1.10.0' < '1.9.0'` est vrai !) serait faux.

- **Exacte** : `[x, y, z]` à `[x, y, z + 1]`. Elle exige ses trois parties.
- **`^`** : la borne haute incrémente le premier chiffre **non nul** parmi ceux écrits, et remet la suite à zéro.
  Si tout ce qui est écrit vaut 0, on incrémente la position qui suit la dernière écrite (`^0.0` : avant 0.1.0 ;
  `^0` : avant 1.0.0).
- **`~`** : laisse bouger la dernière partie écrite, sauf qu'avec une seule partie (`~2`) il se comporte comme `^2`.
- **`.*`** : la mineure fixée, le correctif libre.

Les expressions régulières ancrées (`^…$`) refusent tout ce qui n'est pas prévu, au lieu de deviner.
