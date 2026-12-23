---
title: La mémoïsation
level: 3
kind: procedural
minutes: 7
summary: Garder le résultat de chaque sous-problème pour ne jamais le recalculer ; une récursion exponentielle devient proportionnelle au nombre de sous-problèmes différents.
seeAlso: [algo.recursion, algo.tabulation, algo.hashing]
---
## Des sous-problèmes qui reviennent

Combien de chemins mènent le robot du coin haut gauche au coin bas droit d'un quartier de `l × c` carrefours,
en n'allant qu'à droite ou en bas ?

```python
def chemins(l, c):
    if l == 0 or c == 0:
        return 1
    return chemins(l - 1, c) + chemins(l, c - 1)
```

Juste, mais `chemins(15, 15)` fait des centaines de millions d'appels (310 millions) : `chemins(1, 1)` à lui seul
est recalculé environ 40 millions de fois, une fois par chemin qui y mène. Les **sous-problèmes se recouvrent**.

## Retenir chaque résultat

```python
from functools import cache


@cache
def chemins(l, c):
    if l == 0 or c == 0:
        return 1
    return chemins(l - 1, c) + chemins(l, c - 1)
```

`@cache` garde chaque résultat dans un dict dont la clé est le tuple des arguments. Le premier appel avec
`(13, 13)` calcule, les suivants lisent. Il n'y a plus que `l × c` sous-problèmes différents, chacun calculé
une fois : O(l × c).

Sans décorateur, la même chose avec un dict explicite :

```python
memo = {}


def chemins(l, c):
    if l == 0 or c == 0:
        return 1
    if (l, c) not in memo:
        memo[(l, c)] = chemins(l - 1, c) + chemins(l, c - 1)
    return memo[(l, c)]
```

## La méthode

1. **Définir l'état** : les paramètres qui suffisent à décrire un sous-problème (ici, la position).
2. **Écrire la récurrence** : la réponse d'un état en fonction d'états plus petits, et les cas de base.
3. **Mémoïser** : `@cache` ou un dict.
4. **Coût** = nombre d'états × travail par état.

Les arguments doivent être **hachables** (nombres, chaînes, tuples) : une liste en argument empêche `@cache`
de fonctionner. On passe plutôt un indice dans la liste, qui reste accessible par fermeture.

## La limite

La mémoïsation reste une récursion : sa profondeur suit la plus longue chaîne d'appels imbriqués. Python
s'arrête vers 1000 niveaux. Le correcteur de Level Up a une pile bien plus petite, et chaque intermédiaire
(décorateur, générateur passé à `min` ou `sum`) en consomme : avec `@cache` et `min(… for …)`, compte une
vingtaine de niveaux sûrs ; avec `@cache` et une boucle `for`, une cinquantaine ; avec un dict explicite et une
boucle, plusieurs centaines. Au-delà, on **tabule** : on remplit la table du plus petit au plus grand, avec des
boucles, sans aucune récursion.
