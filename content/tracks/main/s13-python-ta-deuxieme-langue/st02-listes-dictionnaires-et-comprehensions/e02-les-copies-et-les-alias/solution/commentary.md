- `[[0] * 3] * 2` répète **la même** liste intérieure : modifier `grille[0]` modifie aussi `grille[1]`. Pour
  une vraie grille : `[[0] * 3 for _ in range(2)]`.
- `tournee` contient la liste `lot` elle-même ; `dict(tournee)` copie le dict mais pas la liste : `"D"` est
  ajouté à la seule liste qui existe.
- Les majuscules passent avant les minuscules dans l'ordre des caractères ; `key=str.lower` compare sans tenir
  compte de la casse. `sorted` ne touche pas à `noms`.
- `noms.sort()` renvoie `None` : ne l'écris jamais dans une expression.
- La compréhension rencontre `"R-07"` deux fois : la clé est réécrite, elle n'apparaît qu'une fois.
