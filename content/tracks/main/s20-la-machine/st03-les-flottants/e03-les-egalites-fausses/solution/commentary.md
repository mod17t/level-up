- `0 1` : 0,1, 0,2 et 0,3 sont tous les trois arrondis, et la somme tombe sur le `double` voisin de celui de 0,3. En
  revanche, 0,25, 0,5 et 0,75 sont exacts.
- `0 1` : 0,1 arrondi sur 24 bits et 0,1 arrondi sur 53 bits sont deux nombres différents. Pour 0,5, les deux sont exacts,
  donc égaux.
- `16777216.0 16777218.0` : à cette taille, seuls les nombres pairs existent. 16 777 217 est à mi-chemin de ses voisins :
  l'arrondi choisit celui dont le dernier bit est 0. 16 777 218 existe : rien n'est arrondi.
- `0.0 3.0` : l'écart vaut 8 vers cent millions, donc 100 000 003 est arrondi à 100 000 000 ; le 3 est absorbé. Dans
  l'autre ordre, la soustraction est faite d'abord, et rien ne se perd. Mêmes nombres, mêmes opérations, autre résultat.
- `1 1 0` : l'infini dépasse tout nombre fini et est égal à lui-même. Mais infini − infini ne vaut pas 0 : c'est NaN.
- `0 1 0` : NaN n'est égal à rien, donc `rien != rien` est vrai. C'est le seul nombre qui diffère de lui-même.
- `0 1` : deux façons d'écrire « entre 0 et 9 » qui se valent pour un entier, mais pas ici. « Ni trop petit, ni trop
  grand » accepte NaN, car les deux comparaisons sont fausses. C'est ainsi que le contrôle du banc laissait passer des
  mesures absentes.
- `6.0 7.0` : `7 / 2` est fait d'abord, entre deux entiers, et vaut 3. Avec `2.0`, la division est décimale dès le début.
