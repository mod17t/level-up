## Ticket VOL-1122 · Les propriétés des relations

Une relation sur un ensemble `E` est un `set` de couples `(x, y)` d'éléments de `E`. `relations.py` contient
déjà `reflexive(E, R)` et `symetrique(R)`. Écris :

- **`antisymetrique(R)`** et **`transitive(R)`** : des booléens, selon les définitions du cours.
- **`classes(E, R)`** : si `R` est une relation d'équivalence sur `E`, la liste de ses classes, chacune en liste
  triée, les classes rangées par leur plus petit élément. Sinon, lève `ValueError`.
- **`fermeture_transitive(E, R)`** : la fermeture transitive de `R`, en `set` de couples.

```python
R = {(1, 2), (2, 3)}
transitive(R)                                    # False
fermeture_transitive({1, 2, 3}, R)               # {(1, 2), (2, 3), (1, 3)}
antisymetrique({(1, 2), (2, 1)})                 # False

E = {0, 1, 2, 3, 4, 5}
classes(E, {(x, y) for x in E for y in E if x % 3 == y % 3})   # [[0, 3], [1, 4], [2, 5]]
classes(E, {(x, x) for x in E} | {(0, 1)})                     # ValueError : pas symétrique
```

Les éléments de `E` sont des entiers. Le registre a quelques centaines d'éléments et des milliers de couples :
évite les triples boucles sur `E`.
