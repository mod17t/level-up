## Ce qui sert des saisons précédentes

Il suffit ici de savoir suivre les arêtes d'un graphe à partir d'un sommet, en marquant les sommets déjà vus,
comme dans la fermeture transitive de l'étape 3. Ce qui est nouveau, c'est de **démontrer** ce que ces parcours
calculent ; la saison 15 en fera des algorithmes complets (parcours en largeur et en profondeur). La saison 15 utilisera ces théorèmes sans les redémontrer, et la saison 17
montrera que certains problèmes de graphes voisins sont NP-complets.

## Vocabulaire

Un graphe a des **sommets** et des **arêtes** (ici non orientées ; deux sommets peuvent être reliés plusieurs
fois). Le **degré** d'un sommet est son nombre d'arêtes. Un **chemin** enchaîne des arêtes ; un **cycle** revient
à son point de départ ; sa **longueur** est son nombre d'arêtes. Un graphe est **connexe** si tout sommet atteint
tout autre.

## Le lemme des poignées de main

**La somme des degrés vaut deux fois le nombre d'arêtes**, car chaque arête compte une fois à chacun de ses deux
bouts. Conséquence : le nombre de sommets de degré impair est **pair**. Un argument de quatre mots qui règle
beaucoup de questions d'existence.

## Les arbres

Pour un graphe à n sommets, ces propriétés sont équivalentes : connexe et sans cycle ; connexe avec n − 1
arêtes ; sans cycle avec n − 1 arêtes ; un chemin unique entre deux sommets. La preuve se fait par récurrence :
un arbre fini d'au moins deux sommets a une **feuille** (le bout d'un plus long chemin), et retirer une feuille
laisse un arbre à n − 1 sommets.

## Graphes bipartis et cycles impairs

Un graphe est **biparti** si ses sommets se répartissent en deux camps, chaque arête allant d'un camp à l'autre.

**Théorème** : un graphe est biparti **si et seulement s'il n'a aucun cycle de longueur impaire**.

- Dans un sens : le long d'un cycle, les camps alternent ; un nombre impair de pas ramène au départ dans le camp
  opposé, contradiction.
- Dans l'autre : on parcourt chaque composante en largeur depuis une racine, et on met chaque sommet dans le camp
  de la parité de sa distance. Si une arête relie deux sommets du même camp, leurs chemins vers la racine dans
  l'arbre du parcours, plus cette arête, forment un cycle **impair**. En effet, dans un parcours en largeur,
  deux voisins ont des distances qui diffèrent d'au plus 1 ; de même parité, elles sont donc égales. Les deux
  chemins jusqu'au premier ancêtre commun ont alors la même longueur, et l'arête en ajoute une.

Un tel algorithme est **certifiant** : il renvoie soit les deux camps, soit un cycle impair, et chacun se
vérifie en temps linéaire sans faire confiance au code qui l'a produit.

## Chemins et cycles eulériens

Passer **une fois par chaque arête** :

- un **cycle eulérien** existe si et seulement si toutes les arêtes sont dans une même composante connexe et tous
  les degrés sont **pairs** ;
- un **chemin eulérien** non fermé existe si et seulement si les arêtes sont dans une même composante et
  **exactement deux** sommets ont un degré impair : ce sont ses extrémités.

La nécessité vient du décompte : chaque passage par un sommet consomme une arête pour entrer et une pour sortir.
La suffisance se démontre par construction : l'algorithme de **Hierholzer** part d'un sommet (de degré impair
s'il y en a), suit des arêtes inutilisées jusqu'à être bloqué, puis revient en arrière et **greffe** un nouveau
cycle à chaque sommet qui a encore des arêtes libres. Avec une pile, et un pointeur par sommet vers sa
prochaine arête à essayer, il coûte O(n + m).

Attention au voisin trompeur : passer une fois par chaque **sommet** (chemin hamiltonien) est NP-complet.

## Coloration

Colorier les sommets pour que deux voisins aient des couleurs différentes. Deux couleurs : c'est être biparti,
linéaire. Trois couleurs : NP-complet. Un glouton qui donne à chaque sommet la plus petite couleur libre en
utilise au plus (degré maximal + 1).
