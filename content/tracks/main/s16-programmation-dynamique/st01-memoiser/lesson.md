## Un code juste, mais trop lent

Un robot part du carrefour en haut à gauche d'un quartier et doit atteindre celui en bas à droite. À chaque
carrefour, il peut aller à droite, en bas, ou en diagonale (en bas à droite). Combien de trajets différents ?

```python
def trajets(l, c):
    """Trajets du carrefour (0, 0) au carrefour (l, c)."""
    if l == 0 or c == 0:
        return 1
    return trajets(l - 1, c) + trajets(l, c - 1) + trajets(l - 1, c - 1)
```

C'est la saison 15 : un cas de base, des appels sur des problèmes plus petits. Mais `trajets(12, 12)` prend
plusieurs secondes, et `trajets(16, 16)` ne finit pas. Dessine l'arbre d'appels de `trajets(2, 2)` :
`trajets(1, 1)` y apparaît trois fois, et chacune de ces fois recalcule tout son sous-arbre.

## Des sous-problèmes qui se recouvrent

Il n'y a que `(l + 1) × (c + 1)` questions différentes possibles : « combien de trajets jusqu'à `(i, j)` ? ».
La version naïve en pose des millions, parce que la même question est atteinte par de nombreux chemins de
l'arbre d'appels. C'est la signature d'un problème de **programmation dynamique** :

1. une **récurrence** (la réponse se calcule à partir de réponses à des questions plus petites) ;
2. des sous-problèmes qui **se recouvrent** (les mêmes questions reviennent).

Sans recouvrement (le tri fusion, le parcours d'un arbre), mémoïser ne sert à rien : chaque question n'est
posée qu'une fois.

## Mémoïser

```python
from functools import cache


@cache
def trajets(l, c):
    if l == 0 or c == 0:
        return 1
    return trajets(l - 1, c) + trajets(l, c - 1) + trajets(l - 1, c - 1)
```

`@cache` enveloppe la fonction : avant chaque appel, il cherche le tuple des arguments dans un dict ; s'il y
est, il renvoie la valeur gardée sans exécuter le corps. Chaque état est calculé **une fois** :
`(l + 1) × (c + 1)` états, trois additions chacun, O(l × c).

La même chose à la main :

```python
memo = {}


def trajets(l, c):
    if l == 0 or c == 0:
        return 1
    if (l, c) not in memo:
        memo[(l, c)] = trajets(l - 1, c) + trajets(l, c - 1) + trajets(l - 1, c - 1)
    return memo[(l, c)]
```

## Définir l'état

L'étape difficile n'est pas le décorateur, c'est de choisir **ce qui décrit un sous-problème**. Avec un plan
du quartier où certains carrefours sont fermés, l'état reste la position `(i, j)` : le plan ne change pas d'un
appel à l'autre. On le laisse donc **hors des arguments**, accessible par fermeture :

```python
def trajets_ouverts(plan):
    @cache
    def depuis(i, j):
        ...                         # lit plan[i][j], appelle depuis(i + 1, j)…
    return depuis(0, 0)
```

`@cache` exige des arguments **hachables** : `depuis(plan, 0, 0)` avec une liste lève `TypeError`. Et une
fonction mémoïsée définie dans la fonction principale repart d'un cache vide à chaque nouveau plan, ce qui
est exactement ce qu'on veut.

Pour un **maximum** ou un **minimum**, la récurrence garde la même forme ; seul le cas « impossible » demande
une valeur à part (`None`, ou `float("-inf")` pour un maximum), qu'il faut savoir combiner.

## La limite de profondeur

La mémoïsation reste une récursion. Python s'arrête vers 1000 niveaux ; le correcteur bien avant, parce que
`@cache` et un générateur passé à `min` ou `max` ajoutent chacun des intermédiaires sur la pile : compte une
vingtaine de niveaux sûrs dans ce cas. Les exercices de cette étape restent petits ; l'étape suivante
supprime la limite en remplissant une table avec des boucles.
