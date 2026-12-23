- `-7 / 2` vaut `-3` : Java tronque vers zéro, comme `intdiv` en PHP, alors que `//` en Python arrondit vers
  moins l'infini (`-4`). `7 % 3` vaut `1`.
- `(int) 3.99` tronque (`3`) ; `Math.round` arrondit au plus proche, et une moitié vers le haut : `2.5` donne
  `3`, `-2.5` donne `-2` (vers plus l'infini). Python aurait donné `2` pour `round(2.5)`.
- `Integer.MAX_VALUE + 1` repart à la plus petite valeur d'un `int`. Aucune exception : c'est au code de
  calculer en `long`, ou d'utiliser `Math.addExact`, qui lève `ArithmeticException` en cas de dépassement.
- `"x" + 1 + 2` : la chaîne vient en premier, tout est concaténé (`x12`). `(1 + 2)` est calculé d'abord grâce
  aux parenthèses. `'a' + 1` additionne le code du caractère (97) et 1 : c'est un `int`, `98`.
- `new String("OK")` crée un nouvel objet : `==` répond `false`, `equals` compare le texte et répond `true`.
  Une chaîne lue dans un fichier ou découpée par `split` est toujours un objet nouveau.
