## Exemple commenté : fusionner les lots au moindre coût

Des lots de colis sont posés en ligne. On fusionne deux lots **voisins** en un seul, pour un coût égal à la
somme de leurs poids, jusqu'à n'avoir plus qu'un lot.

```python
def fusions(poids):
    n = len(poids)
    prefixe = [0]
    for p in poids:
        prefixe.append(prefixe[-1] + p)       # poids de i..j : prefixe[j + 1] - prefixe[i]

    cout = [[0] * n for _ in range(n)]        # cout[i][j] : tout fusionner de i à j
    for longueur in range(2, n + 1):
        for i in range(n - longueur + 1):
            j = i + longueur - 1
            cout[i][j] = min(cout[i][k] + cout[k + 1][j] for k in range(i, j))
            cout[i][j] += prefixe[j + 1] - prefixe[i]
    return cout[0][n - 1]


print(fusions([3, 1, 2]))      # 9 : 1 + 2 = 3, puis 3 + 3 = 6
print(fusions([4, 4, 4, 4]))   # 32 : deux paires (8 + 8), puis 16
```

- **État** : `cout[i][j]` est le coût minimal pour réunir en un lot les lots de `i` à `j`.
- **Récurrence** : la dernière fusion réunit un lot `i..k` et un lot `k + 1..j` ; elle paie tout le poids de
  `i..j`, quel que soit `k`.
- **Ordre** : par longueur croissante, pour que les morceaux plus courts soient prêts.
