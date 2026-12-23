## Ticket VOL-1152 · La tournée de la balayeuse

Les carrefours sont numérotés de `0` à `n - 1`, chaque rue est une paire `(u, v)` avec `u != v`. Deux rues
peuvent relier les mêmes carrefours. Il y a au moins une rue. `euler.py` contient déjà `degres(n, rues)` et
`rues_connexes(n, rues)`, qui dit si toutes les rues sont dans une même composante. Écris :

- **`eulerien(n, rues)`** : `"cycle"` si la balayeuse peut passer une fois dans chaque rue et revenir à son
  départ, sinon `"chemin"` si elle peut passer une fois dans chaque rue sans revenir, sinon `None`.
- **`circuit(n, rues)`** : si `eulerien` ne renvoie pas `None`, la liste des `m + 1` carrefours visités, où
  chaque rue est empruntée exactement une fois (dans un sens ou dans l'autre) ; sinon `None`.

```python
carre = [(0, 1), (1, 2), (2, 3), (3, 0)]
eulerien(4, carre)                    # "cycle"
circuit(4, carre)                     # [0, 1, 2, 3, 0], ou tout autre tour valable
eulerien(4, carre + [(0, 2)])         # "chemin" : 0 et 2 sont de degré 3
circuit(4, carre + [(0, 2)])          # par exemple [0, 1, 2, 3, 0, 2]
eulerien(4, [(0, 1), (2, 3)])         # None : deux morceaux
```

La ville compte des dizaines de milliers de rues : en temps linéaire, et sans récursion.
