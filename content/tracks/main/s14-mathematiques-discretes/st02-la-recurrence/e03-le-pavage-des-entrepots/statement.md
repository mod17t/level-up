## Ticket VOL-1113 · Le pavage des entrepôts

Les entrepôts de Volta ont des zones carrées de 2ⁿ × 2ⁿ cases, avec un poteau sur une case. Le service veut les
couvrir de **dalles en L** de trois cases (un carré de 2 × 2 privé d'une case), sans chevauchement ni dalle qui
dépasse, toutes les cases sauf celle du poteau.

Écris **`paver(n, ligne, colonne)`** qui renvoie la zone sous forme de liste de `2ⁿ` lignes de `2ⁿ` entiers :

- `0` sur la case du poteau, en `(ligne, colonne)` ;
- sur les autres, le numéro de la dalle qui la couvre, de `1` au nombre de dalles ; chaque numéro couvre
  exactement trois cases qui forment un L.

```python
paver(1, 0, 0)    # [[0, 1], [1, 1]]
paver(2, 3, 1)    # par exemple :
                  # [[2, 2, 3, 3],
                  #  [2, 1, 1, 3],
                  #  [4, 4, 1, 5],
                  #  [4, 0, 5, 5]]
```

N'importe quel pavage valable convient, avec n'importe quelle numérotation. Les zones vont jusqu'à `n = 7`
(128 × 128 cases).
