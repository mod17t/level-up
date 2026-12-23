---
title: Le sac à dos
level: 3
kind: procedural
minutes: 8
summary: Choisir parmi des objets de poids et de valeur donnés ceux qui maximisent la valeur sans dépasser une capacité ; une table indexée par l'objet et la capacité restante.
seeAlso: [algo.tabulation, algo.backtracking, algo.glouton]
---
## Le problème

Une soute de 10 kg, des colis qui ont chacun un poids et une priorité. Quels colis charger pour maximiser la
priorité totale ? Essayer tous les sous-ensembles (backtracking) coûte 2ⁿ. Trier par priorité au kilo
(glouton) ne donne pas toujours le meilleur. La programmation dynamique, si.

## L'état et la récurrence

`meilleur[i][c]` : la meilleure valeur avec les `i` premiers colis et une capacité `c`. Pour le colis `i`
(poids `p`, valeur `v`), deux choix :

- ne pas le prendre : `meilleur[i - 1][c]` ;
- le prendre, s'il tient : `v + meilleur[i - 1][c - p]`.

```python
def sac(colis, capacite):
    n = len(colis)
    meilleur = [[0] * (capacite + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        poids, valeur = colis[i - 1]
        for c in range(capacite + 1):
            meilleur[i][c] = meilleur[i - 1][c]
            if poids <= c:
                meilleur[i][c] = max(meilleur[i][c], valeur + meilleur[i - 1][c - poids])
    return meilleur[n][capacite]
```

Coût : O(n × capacité). Ce n'est pas polynomial en la taille des données (une capacité de 10⁹ rendrait la
table impossible) : on dit **pseudo-polynomial**. Les poids doivent être des entiers (ou se ramener à des
entiers : des grammes, des demi-kilos).

## Reconstruire le chargement

On remonte depuis `meilleur[n][capacite]` : si `meilleur[i][c] == meilleur[i - 1][c]`, le colis `i` n'est
pas nécessaire, on passe à `i - 1` ; sinon il est pris, et on continue avec `c - poids`.

## Une seule ligne

La ligne `i` ne dépend que de la ligne `i - 1`. On peut n'en garder qu'une, à condition de parcourir les
capacités **de la plus grande à la plus petite** : sinon un colis serait compté plusieurs fois. Parcourues
dans l'ordre croissant, on obtient justement la variante où chaque colis est disponible en autant
d'exemplaires qu'on veut.

## Variantes

- Deux contraintes (poids et volume) : un état à trois dimensions `(i, poids, volume)`.
- Exemplaires illimités : capacités parcourues dans l'ordre croissant.
- Remplir exactement : les cases inatteignables valent `-inf` au lieu de 0.
