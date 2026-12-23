## Exemple commenté : la table du sac à dos

Une soute de 10 kg et trois colis : A (6 kg, priorité 30), B (5 kg, priorité 24), C (5 kg, priorité 24).

```python
def meilleure_valeur(colis, capacite):
    n = len(colis)
    meilleur = [[0] * (capacite + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        poids, valeur = colis[i - 1]
        for c in range(capacite + 1):
            meilleur[i][c] = meilleur[i - 1][c]
            if poids <= c:
                meilleur[i][c] = max(meilleur[i][c], valeur + meilleur[i - 1][c - poids])
    return meilleur[n][capacite]


print(meilleure_valeur([(6, 30), (5, 24), (5, 24)], 10))   # 48
```

La table, une ligne par colis ajouté, une colonne par capacité de 0 à 10 :

```text
             0   1   2   3   4   5   6   7   8   9  10
aucun        0   0   0   0   0   0   0   0   0   0   0
+ A (6, 30)  0   0   0   0   0   0  30  30  30  30  30
+ B (5, 24)  0   0   0   0   0  24  30  30  30  30  30
+ C (5, 24)  0   0   0   0   0  24  30  30  30  30  48
```

1. Chaque case choisit entre « sans ce colis » (la case au-dessus) et « avec ce colis » (sa valeur plus la case
   de la ligne au-dessus, décalée de son poids vers la gauche).
2. Sur la ligne B, la capacité 10 ne peut pas contenir A et B (11 kg) : le meilleur reste 30.
3. Sur la ligne C, capacité 10 : 24 + la case (ligne B, capacité 5), qui vaut 24. Total : 48, mieux que 30.
4. Le glouton « meilleure priorité au kilo d'abord » prend A (5 par kilo) et s'arrête à 30.
