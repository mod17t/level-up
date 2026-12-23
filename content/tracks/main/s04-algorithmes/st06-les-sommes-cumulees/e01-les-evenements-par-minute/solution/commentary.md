- Le travail se déplace de la question vers la construction : O(n) une fois, puis O(1) par question.
- Les deux erreurs typiques sont des décalages d'un indice : lire `$prefix[$b]` (oublie la minute `$b`) ou
  `$prefix[$a - 1]` (compte la minute `$a - 1`).
- Le préfixe vide évite la branche `if ($a === 0)` : moins de code, moins de cas à tester.
