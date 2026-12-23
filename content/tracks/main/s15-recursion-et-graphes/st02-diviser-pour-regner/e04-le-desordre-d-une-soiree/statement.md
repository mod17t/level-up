## Ticket VOL-1316 · Le désordre d'une soirée

Chaque soir, les colis arrivent dans l'ordre des scans. Chaque colis porte un **code d'adresse** (un entier) et
les robots livrent dans l'ordre croissant des codes. L'équipe mesure le **désordre** d'une soirée : le nombre de
paires de colis `(i, j)` avec `i < j` (le colis `i` scanné avant le colis `j`) et `codes[i] > codes[j]`.
Deux colis de même code ne sont **pas** une paire inversée.

Écris dans `desordre.py` :

- **`desordre(codes)`** : le désordre de la liste `codes`, en **O(n log n)** ; une soirée compte jusqu'à
  30 000 colis.
- **`soiree_la_plus_desordonnee(soirees)`** : `soirees` est un dict `{nom: codes}` ; renvoie le nom de la soirée
  au plus grand désordre, le plus petit nom dans l'ordre alphabétique en cas d'égalité, ou `None` si le dict est
  vide.

Les listes reçues ne doivent pas être modifiées.

```python
desordre([3, 1, 2])          # 2 : (3, 1) et (3, 2)
desordre([2, 2, 1])          # 2 : les deux 2 passent devant le 1, mais (2, 2) ne compte pas
soiree_la_plus_desordonnee({"lundi": [1, 2, 3], "mardi": [2, 1]})   # "mardi"
```
