On cherche le **dernier** indice tel que `$starts[$i] <= $t`. À chaque tour :

- si `$starts[$mid] <= $t`, `$mid` est un candidat ; un meilleur candidat ne peut être qu'**à droite** : on le
  retient et on continue avec `lo = mid + 1` ;
- sinon, le segment cherché est **à gauche** : `hi = mid - 1`.

La boucle s'arrête quand `lo > hi` ; `$found` contient le dernier candidat retenu, ou `-1` s'il n'y en a jamais eu.

Variante : PHP n'a pas d'équivalent de `bisect` ; écrire ces dix lignes une fois, avec leurs tests de bornes,
évite les erreurs d'un indice (« off-by-one ») qui sont la grande spécialité de la recherche binaire.
