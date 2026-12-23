- `0.1 + 0.2` vaut 0,30000000000000004 : l'égalité est fausse, la comparaison avec une tolérance est vraie.
- `'1e1' == '10'` : deux chaînes numériques, comparées comme nombres (10 et 10). Depuis PHP 8, `'abc' == 0`
  compare des chaînes et donne faux. `null == false` est vrai.
- `'10' < '9'` : nombres, 10 < 9 est faux. `'10' < '9a'` : `'9a'` n'est pas numérique, comparaison de chaînes,
  `'1'` vient avant `'9'`.
- `array_search` renvoie 0, la position des Ours, et 0 est faux dans un `if`.
- Après la première boucle, `$p` est une référence vers `$points[2]`. La seconde boucle y écrit 10, puis 20,
  puis 20 : le dernier élément est écrasé. `unset($p)` après la première boucle évite le piège.
- `range(1, 10, 3)` : 1, 4, 7, 10. `strlen` compte les octets : « è » en prend deux en UTF-8.
