---
title: Les sous-séquences
level: 3
kind: procedural
minutes: 7
summary: Plus longue sous-séquence commune à deux suites, plus longue sous-séquence croissante d'une suite, par des tables où chaque case regarde ses voisines.
seeAlso: [algo.tabulation, algo.distance-edition]
---
## Sous-séquence, pas sous-chaîne

Une **sous-séquence** garde l'ordre mais pas forcément la contiguïté : `ACE` est une sous-séquence de
`ABCDE`. Deux robots ont enregistré la suite des carrefours qu'ils ont traversés ; quel est le plus long
parcours qu'ils ont en commun, dans le même ordre ?

## Plus longue sous-séquence commune

`lcs[i][j]` : la longueur de la plus longue sous-séquence commune aux `i` premiers éléments de `a` et aux `j`
premiers de `b`.

- si `a[i - 1] == b[j - 1]` : `lcs[i][j] = lcs[i - 1][j - 1] + 1` (on garde cet élément commun) ;
- sinon : `lcs[i][j] = max(lcs[i - 1][j], lcs[i][j - 1])` (on abandonne le dernier élément de l'une ou de
  l'autre).

Coût : O(n × m). Pour retrouver la sous-séquence, on remonte depuis la dernière case en suivant ces mêmes
règles.

## Plus longue sous-séquence croissante

`fin[i]` : la longueur de la plus longue sous-séquence croissante qui **se termine** par l'élément `i`.

```python
fin = [1] * n
for i in range(n):
    for j in range(i):
        if suite[j] < suite[i]:
            fin[i] = max(fin[i], fin[j] + 1)
```

La réponse est `max(fin)`, pas `fin[-1]` : la meilleure sous-séquence ne finit pas forcément au dernier
élément. Coût : O(n²). Une méthode en O(n log n) existe (avec une recherche binaire sur les plus petites fins
possibles), utile au-delà de quelques milliers d'éléments.

## Retrouver la sous-séquence

Retenir, pour chaque `i`, l'indice `j` qui a donné le meilleur `fin[i]` (son **précédent**), puis remonter
depuis l'élément où se trouve le maximum.
