- Deux phases : les arguments d'abord (toute erreur sort avec 2 avant de toucher au fichier), puis le fichier.
- `--help` est cherché avant le reste, jusqu'à `--` : il gagne même sur une option inconnue, mais après `--`
  c'est un nom de fichier comme un autre.
- Un drapeau `$options` passe à faux après `--` : la suite est prise telle quelle.
- La date est validée en relisant ce qu'on a lu : `2027-02-30` devient le 2 mars, et `format()` ne redonne pas
  le texte d'origine.
- `array_slice(…, true)` garde les index : le numéro de ligne du fichier se déduit de l'index, lignes vides
  comprises.
- Les données vont sur `$out`, tout le reste sur `$err` ; le code final dit si des lignes ont été perdues.
