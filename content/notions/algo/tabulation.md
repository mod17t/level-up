---
title: La tabulation
level: 3
kind: procedural
minutes: 7
summary: Remplir la table des sous-problèmes du plus petit au plus grand avec des boucles, sans récursion, puis reconstruire la solution en remontant la table.
seeAlso: [algo.memoisation]
---
## Du haut vers le bas, ou du bas vers le haut

La mémoïsation part de la grande question et descend vers les petites, à la demande. La **tabulation** fait
l'inverse : elle calcule d'abord tous les petits sous-problèmes, puis les plus grands, dans un ordre où
chaque case ne dépend que de cases déjà remplies.

```python
def chemins(l, c):
    table = [[1] * (c + 1) for _ in range(l + 1)]
    for i in range(1, l + 1):
        for j in range(1, c + 1):
            table[i][j] = table[i - 1][j] + table[i][j - 1]
    return table[l][c]
```

## Ce que la tabulation apporte

- **Aucune récursion** : pas de limite de profondeur, et pas de coût d'appel de fonction.
- **Un ordre explicite** : on voit exactement quelles cases sont calculées.
- **Moins de mémoire** quand une ligne ne dépend que de la précédente : on garde deux lignes (ou une seule,
  bien parcourue) au lieu de toute la table.

Ce qu'elle coûte : il faut trouver un ordre de remplissage valide, et elle calcule **tous** les états, même
ceux dont la réponse n'a pas besoin.

## L'ordre de remplissage

Avant d'écrire les boucles, regarde de quelles cases dépend `table[i][j]`. Si c'est `[i - 1][…]` et
`[i][j - 1]`, des boucles croissantes sur `i` puis `j` conviennent. Une erreur d'ordre lit une case pas
encore remplie : le résultat est faux sans erreur visible.

## Reconstruire la solution

La table donne la **valeur** optimale. Pour savoir **quels choix** y mènent, on part de la dernière case et
on remonte : à chaque case, on regarde de quelle case voisine vient la valeur, et on la suit. On peut aussi
retenir le choix fait dans chaque case, au moment du remplissage.

## Les valeurs impossibles

Pour un minimum, une case inatteignable vaut `float("inf")` ; pour un maximum, `float("-inf")`. Ces valeurs
se propagent correctement dans `min` et `max`, à condition de ne pas les confondre avec 0. `None` ne se propage
pas : `max(None, 3)` lève une `TypeError`, il faut le tester à part.
