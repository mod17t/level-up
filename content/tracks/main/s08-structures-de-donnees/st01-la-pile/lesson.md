## Le pont avec la saison 7

Dans la saison 7, tu as utilisé `SplStack` et `SplQueue` sans voir l'intérieur. Cette saison, tu construis chaque
structure toi-même. Pas pour remplacer celles de PHP au travail, mais pour savoir **ce qu'elles coûtent** et
reconnaître celle qu'un problème demande. C'est ce que vérifient les entretiens techniques des grandes équipes.

## La pile

Trois opérations, toutes en O(1) :

```php
$stack = [];
$stack[] = 'a';                 // empiler
$stack[] = 'b';
$top = $stack[array_key_last($stack)];   // regarder : 'b'
$x = array_pop($stack);         // dépiler : 'b'
```

On ne touche qu'au sommet. Si tu as besoin du milieu, ce n'est pas une pile.

## Reconnaître un problème de pile

« Le plus récent d'abord » ou « fermer dans l'ordre inverse de l'ouverture ».

**Les expressions imbriquées.** On parcourt l'expression ; chaque symbole ouvrant est empilé ; chaque fermant doit
correspondre au **sommet**, qu'on dépile. À la fin, la pile doit être vide.

```
( zone = 'A' and [ heure > 22 ] )
↑ empile (   ↑ empile [   ↑ dépile [   ↑ dépile (   → pile vide : bien formée
```

**L'annulation.** Chaque action est empilée ; annuler dépile la dernière et l'empile sur une seconde pile, celle
du rétablissement. Une nouvelle action vide la pile de rétablissement.

## La pile d'appels

Quand une fonction en appelle une autre, PHP **empile** le contexte de l'appelant (ses variables, l'endroit où
reprendre). Au `return`, il le **dépile** et reprend. Une fonction récursive empile un contexte par appel : trop
d'appels imbriqués, et la pile déborde. Toute récursion peut se réécrire avec une pile explicite, et c'est parfois
nécessaire pour traiter de très grandes profondeurs.
