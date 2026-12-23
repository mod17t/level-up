## Exemple commenté : compter les trajets sans récursion

Le même problème qu'à l'étape précédente (droite, bas, diagonale ; `#` fermé), tabulé de deux façons :

```python
def trajets(plan):
    h, l = len(plan), len(plan[0])
    nombre = [[0] * (l + 1) for _ in range(h + 1)]
    for i in range(h - 1, -1, -1):
        for j in range(l - 1, -1, -1):
            if plan[i][j] == "#":
                nombre[i][j] = 0
            elif (i, j) == (h - 1, l - 1):
                nombre[i][j] = 1
            else:
                nombre[i][j] = nombre[i + 1][j] + nombre[i][j + 1] + nombre[i + 1][j + 1]
    return nombre[0][0]


def trajets_econome(plan):
    h, l = len(plan), len(plan[0])
    suivante = [0] * (l + 1)
    for i in range(h - 1, -1, -1):
        courante = [0] * (l + 1)
        for j in range(l - 1, -1, -1):
            if plan[i][j] == "#":
                courante[j] = 0
            elif (i, j) == (h - 1, l - 1):
                courante[j] = 1
            else:
                courante[j] = suivante[j] + courante[j + 1] + suivante[j + 1]
        suivante = courante
    return suivante[0]
```

1. `nombre[i][j]` est le nombre de trajets **depuis** `(i, j)` jusqu'à l'arrivée. La case lit le bas, la droite
   et la diagonale : on remplit donc de bas en haut et de droite à gauche.
2. La table a une ligne et une colonne de plus, laissées à 0 : sortir du plan ne mène nulle part. Plus besoin
   de tester les bords.
3. `trajets_econome` ne garde que la ligne en cours et celle du dessous. La mémoire passe de `h × l` cases à
   deux lignes.
4. Aucune des deux fonctions n'est récursive : un plan de 1000 × 1000 ne pose aucun problème de pile.
