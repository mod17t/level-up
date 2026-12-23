- `12` : somme 3, positions 3 et `(9 + 2) % 16 = 11`. `305` : somme 8, positions 8 et `(24 + 3) % 16 = 11`,
  déjà à 1. `4` : positions 4 et 13.
- `21` n'a jamais été ajouté, mais il a la même somme que `12`, donc les mêmes positions : **faux positif**.
  `7` (positions 7 et 6) et `9` (9 et 12) ont un bit à 0 : absents, et c'est certain.
- Le réservoir garde `A` et `B`. Pour `C`, le tirage 2 tombe hors des deux places : `C` n'entre pas. `D`
  (tirage 0) remplace `A`, `E` (tirage 1) remplace `B`.
- Avec un vrai générateur, le tirage pour le `i`-ième élément est pris dans `[0, i - 1]` : il entre avec la
  probabilité `2 / i`.
