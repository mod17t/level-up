## Exemple commenté : la table des carrefours communs

```python
def commun(a, b):
    n, m = len(a), len(b)
    lcs = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                lcs[i][j] = lcs[i - 1][j - 1] + 1
            else:
                lcs[i][j] = max(lcs[i - 1][j], lcs[i][j - 1])

    resultat, i, j = [], n, m
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            resultat.append(a[i - 1])
            i, j = i - 1, j - 1
        elif lcs[i - 1][j] >= lcs[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return resultat[::-1]


a = ["gare", "parc", "ecole", "port", "mairie"]
b = ["parc", "gare", "port", "mairie", "ecole"]
print(commun(a, b))   # ['gare', 'port', 'mairie']
```

La table (une ligne par élément de `a`, une colonne par élément de `b`) :

```text
              parc  gare  port  mairie  ecole
          0     0     0     0      0      0
gare      0     0     1     1      1      1
parc      0     1     1     1      1      1
ecole     0     1     1     1      1      2
port      0     1     1     2      2      2
mairie    0     1     1     2      3      3
```

1. Quand les deux éléments sont égaux, la case vaut la diagonale plus 1 : on les apparie.
2. Sinon, la case reprend la meilleure valeur entre le haut (on oublie l'élément de `a`) et la gauche (on
   oublie celui de `b`).
3. La remontée part du coin bas droit. À égalité entre le haut et la gauche, ce code monte : c'est sa règle de
   préférence, et elle donne `gare, port, mairie` plutôt que `parc, port, mairie`, qui a la même longueur.
