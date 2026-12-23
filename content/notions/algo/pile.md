---
title: La pile
level: 2
kind: procedural
minutes: 4
summary: Dernier entré, premier sorti. La structure des annulations, des parenthèses et des appels de fonctions.
seeAlso: [algo.file, php.spl]
---
## Le principe

Une pile n'offre que trois opérations, toutes en O(1) : **empiler** (ajouter au sommet), **dépiler** (retirer le
sommet) et **regarder** le sommet. On ne touche jamais au milieu.

En PHP, un tableau suffit : `$stack[] = $x;` empile, `array_pop($stack)` dépile, `end($stack)` ou
`$stack[array_key_last($stack)]` regarde. Ces opérations travaillent à la fin du tableau : rien n'est renuméroté.

## Quand la reconnaître

Dès qu'un problème dit « le plus récent d'abord » ou « ce qui a été ouvert doit être fermé dans l'ordre inverse » :

- l'historique d'annulation (et son jumeau, le rétablissement) ;
- les parenthèses, balises et blocs imbriqués ;
- le retour en arrière dans un labyrinthe ou un parcours en profondeur ;
- la **pile d'appels** : chaque appel de fonction empile un contexte, chaque `return` le dépile. Une récursion trop
  profonde la fait déborder.
