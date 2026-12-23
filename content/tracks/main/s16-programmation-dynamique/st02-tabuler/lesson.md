## Plus de pile

La version mémoïsée de `colis_max` s'enfonce d'un niveau par carrefour traversé. Sur un quartier de 300 × 300,
un trajet en traverse jusqu'à 600 : bien au-delà de ce que le correcteur accepte, et proche de la limite de
Python. La **tabulation** garde les mêmes états et la même récurrence, mais remplace les appels par des
boucles.

## De la récurrence à la table

La version mémoïsée, écrite à l'étape précédente, calcule la meilleure valeur **depuis** `(i, j)` jusqu'à
l'arrivée, à partir de trois cases : `(i + 1, j)`, `(i, j + 1)` et `(i + 1, j + 1)`. Pour remplir une table
`meilleur[i][j]`, il faut que ces trois cases soient déjà calculées : on parcourt donc les lignes **de bas en
haut**, et dans chaque ligne les colonnes **de droite à gauche**.

```python
def trajets(plan):
    h, l = len(plan), len(plan[0])
    nombre = [[0] * (l + 1) for _ in range(h + 1)]  # une ligne et une colonne de plus, à 0
    for i in range(h - 1, -1, -1):
        for j in range(l - 1, -1, -1):
            if plan[i][j] == "#":
                nombre[i][j] = 0
            elif (i, j) == (h - 1, l - 1):
                nombre[i][j] = 1
            else:
                nombre[i][j] = nombre[i + 1][j] + nombre[i][j + 1] + nombre[i + 1][j + 1]
    return nombre[0][0]
```

La ligne et la colonne supplémentaires remplacent le test « hors du plan » : elles valent 0, la valeur d'une
position d'où l'on ne peut rien atteindre. Cette astuce de **bordure** simplifie beaucoup de tables.

Un ordre de remplissage faux ne lève aucune erreur : la case lit un 0 pas encore calculé, et le résultat est
faux en silence. Avant d'écrire les boucles, écris la récurrence et entoure les cases qu'elle lit.

## La valeur, puis les choix

La table répond à « combien au mieux ? ». Pour « par où ? », on **remonte** : depuis le départ, on regarde les
trois voisines et on choisit une de celles dont la valeur explique celle de la case (ici : la valeur de la
case moins le colis éventuel de la case). Plusieurs voisines peuvent convenir : une **règle de préférence**
explicite (droite, puis bas, puis diagonale) rend le résultat déterministe.

Comme la table a été remplie **depuis l'arrivée**, la remontée part du départ et avance : on construit le
trajet dans l'ordre. Une table remplie depuis le départ se remonte depuis l'arrivée, et le trajet se construit
à l'envers.

## Moins de mémoire

La ligne `i` ne lit que la ligne `i + 1`. Pour la seule valeur, deux lignes suffisent :

```python
suivante = [0] * (l + 1)
for i in range(h - 1, -1, -1):
    courante = [0] * (l + 1)
    for j in range(l - 1, -1, -1):
        ...                       # lit suivante[j], courante[j + 1], suivante[j + 1]
    suivante = courante
```

Mais la reconstruction a besoin de toute la table (ou de la trace des choix) : on n'économise la mémoire que
si l'on ne veut que la valeur.

## Une dimension

Beaucoup de problèmes n'ont qu'un indice : la meilleure façon d'atteindre la borne `i` d'une route se calcule
à partir des bornes précédentes à portée. On remplit `meilleur[0]`, `meilleur[1]`… dans l'ordre, et l'on
retient pour chaque borne d'où l'on vient (son **précédent**) pour reconstruire le plan à la fin.

## Mémoïser ou tabuler ?

- Mémoïser : rapide à écrire depuis une récurrence, ne calcule que les états utiles, mais récursif.
- Tabuler : pas de limite de profondeur, pas de coût d'appel, mémoire réductible, mais il faut un ordre.

Une méthode sûre : écrire d'abord la version mémoïsée (petite, évidemment juste), la garder pour comparer, puis
tabuler.
