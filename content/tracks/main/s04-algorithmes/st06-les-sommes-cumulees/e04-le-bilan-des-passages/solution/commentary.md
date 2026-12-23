- La plage `[a, b]` est la différence entre le préfixe qui finit en `b` et celui qui s'arrête juste avant `a`. Elle vaut `$k` quand un préfixe **plus ancien** vaut
  `prefix courant - $k`.
- On parcourt les minutes une fois, en tenant à jour le préfixe courant et un tableau associatif
  `valeur => nombre de préfixes déjà vus`. Chaque minute ajoute au total le nombre de préfixes anciens qui
  conviennent, puis s'enregistre elle-même.
- L'ordre compte : on **lit** `$seen[$prefix - $k]` avant d'**enregistrer** `$prefix`, sinon une plage vide
  serait comptée quand `$k = 0`.
- `$seen = [0 => 1]` compte le préfixe vide : les plages qui commencent à la première minute.
- O(n) en temps et en mémoire. Une fenêtre glissante ne marche pas ici : avec des valeurs négatives, agrandir la
  plage peut faire baisser la somme.
