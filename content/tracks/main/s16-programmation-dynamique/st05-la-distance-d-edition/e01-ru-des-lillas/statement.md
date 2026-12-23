## Exemple commenté : la table de « porte » à « parc »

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


print(distance("porte", "parc"))   # 3
```

La table (une ligne par lettre de `porte`, une colonne par lettre de `parc`) :

```text
         p   a   r   c
     0   1   2   3   4
p    1   0   1   2   3
o    2   1   1   2   3
r    3   2   2   1   2
t    4   3   3   2   2
e    5   4   4   3   3
```

1. La première ligne et la première colonne comptent les insertions et les suppressions nécessaires pour
   partir de la chaîne vide, ou y arriver.
2. Case (`p`, `p`) : lettres égales, on recopie la diagonale : 0.
3. Case (`o`, `a`) : lettres différentes, 1 + le minimum du haut (1), de la gauche (1) et de la diagonale (0) :
   1, un remplacement de `o` par `a`.
4. La réponse est la dernière case : 3. En remontant, on retrouve : garder `p`, remplacer `o` par `a`, garder
   `r`, remplacer `t` par `c`, supprimer `e`.
