---
title: L'arbre binaire de recherche
level: 2
kind: procedural
minutes: 6
summary: Un arbre où tout ce qui est à gauche est plus petit et tout ce qui est à droite plus grand ; recherche en O(hauteur), parcours dans l'ordre trié.
seeAlso: [algo.binary-search, algo.tas]
---
## La règle

Chaque nœud a au plus deux enfants. Pour **tout** nœud : les clés du sous-arbre gauche sont plus petites que la
sienne, celles du sous-arbre droit plus grandes. Chercher une clé, c'est la recherche binaire de la saison 4, mais
dans une structure où l'on peut aussi **insérer** sans tout décaler.

```
        50
      /    \
    30      70
   /  \       \
  20  40       90
```

## Les opérations

- **Chercher, insérer** : partir de la racine, aller à gauche ou à droite selon la comparaison. Coût : O(hauteur).
- **Parcours infixe** (gauche, nœud, droite) : les clés sortent **triées**. 20 30 40 50 70 90.
- **Parcours préfixe** (nœud, gauche, droite) : 50 30 20 40 70 90, l'ordre qui permet de reconstruire l'arbre.
- **Requête par intervalle** : on ne descend à gauche que si l'intervalle peut y avoir des clés, de même à droite.
  On ne visite que les branches utiles.

## La hauteur décide de tout

Avec des clés insérées dans un ordre aléatoire, la hauteur reste de l'ordre de 2 à 3 log₂ n : une
quarantaine de niveaux pour 100 000 clés, une cinquantaine pour un million, et un nœud moyen est à environ
1,4 log₂ n de la racine. Insérées **déjà triées**, chaque nœud n'a qu'un enfant droit : l'arbre est une liste, et tout coûte O(n). Les
arbres **équilibrés** (rouge-noir, AVL, B-tree des index de base de données) se réorganisent pour garder une hauteur
en O(log n). Tu retrouveras le B-tree à la saison 11.
