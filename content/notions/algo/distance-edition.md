---
title: La distance d'édition
level: 3
kind: procedural
minutes: 7
summary: Le nombre minimal d'insertions, suppressions et remplacements pour passer d'un mot à un autre ; une table où chaque case choisit la moins chère de trois opérations.
seeAlso: [algo.sous-sequences, algo.tabulation]
---
## Le problème

Un opérateur tape « ru des lillas » au lieu de « rue des lilas ». Quelle adresse
connue est la plus proche de ce qui a été tapé ? La **distance d'édition** (ou distance de Levenshtein)
compte le nombre minimal de modifications d'un caractère (insérer, supprimer, remplacer) pour passer d'une
chaîne à l'autre.

## La table

`d[i][j]` : la distance entre les `i` premiers caractères de `a` et les `j` premiers de `b`.

- `d[i][0] = i` (tout supprimer) et `d[0][j] = j` (tout insérer) ;
- si `a[i - 1] == b[j - 1]` : `d[i][j] = d[i - 1][j - 1]` (rien à faire) ;
- sinon : `1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])`, soit une suppression, une insertion ou un
  remplacement.

```python
def distance(a, b):
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        d[i][0] = i
    for j in range(len(b) + 1):
        d[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                d[i][j] = d[i - 1][j - 1]
            else:
                d[i][j] = 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    return d[len(a)][len(b)]
```

Coût : O(n × m) en temps ; en mémoire aussi, ou O(m) en ne gardant que deux lignes si l'on ne veut que la
distance.

## Retrouver les modifications

On remonte depuis `d[n][m]` : à chaque case, on cherche laquelle des trois voisines a donné la valeur, et on
en déduit l'opération (diagonale égale : rien ; diagonale + 1 : remplacement ; au-dessus : suppression ; à
gauche : insertion). Plusieurs suites de modifications peuvent avoir le même coût : il faut une règle de
préférence pour un résultat déterministe.

## Variantes

Des coûts différents par opération (un remplacement plus cher qu'une insertion), l'échange de deux lettres
voisines (distance de Damerau), ou une recherche limitée à une distance maximale (on peut s'arrêter dès que
toute une ligne dépasse la limite).
