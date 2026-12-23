## Ticket SIL-1743 · Une boucle au lieu de deux

Le code d'étalonnage parcourt une longue liste deux fois : une fois pour décaler, une fois pour multiplier. Un collègue
propose une seule boucle qui fait les deux corrections d'un coup. Avant d'accepter, l'équipe veut une **preuve** que
le résultat est toujours le même.

Le texte ci-dessous vérifie d'abord la loi sur une liste de trois nombres, puis la démontre pour toutes les listes. Il
contient dix trous, numérotés de `(1)` à `(10)`.

**Comment lire les notations.**

- `map(f)(l)` est la liste obtenue en appliquant `f` à chaque élément de `l`.
- `g∘f` est la composée « f puis g » : `(g∘f)(x) = g(f(x))`.
- « x suivi de reste » est une liste non vide. Par exemple, `[3, 5, 1]` est 3 suivi de `[5, 1]` : ici `x` est 3, et
  `reste` est la liste `[5, 1]`.

**Ta réponse.** Écris exactement dix lignes, une par trou, dans l'ordre, sans recopier les numéros :

- lignes 1 à 4, pour les trous `(1)` à `(4)` : un nombre entier ;
- lignes 5 à 10, pour les trous `(5)` à `(10)` : une seule lettre majuscule, choisie dans la liste donnée à la fin du
  texte. Chaque lettre sert au plus une fois, et certaines ne servent pas.

Le trou `(7)` apparaît deux fois dans le texte : c'est la même réponse, à n'écrire qu'une fois.
