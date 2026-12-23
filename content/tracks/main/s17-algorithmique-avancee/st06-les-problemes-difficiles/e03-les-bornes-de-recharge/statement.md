## Ticket VOL-1572 · Les bornes de recharge

Les carrefours sont numérotés de `0` à `n - 1` ; chaque rue est une paire `(u, v)` avec `u != v` (une même rue
peut être listée deux fois). Un **placement** est un ensemble de carrefours qui reçoivent une borne, tel que
**chaque rue** ait une borne à au moins un de ses deux bouts. Écris dans `bornes.py` :

- **`bornes_exactes(n, rues, limite=12)`** : un placement **le plus petit possible**, en liste triée. Le service
  te garantit qu'un placement d'au plus `limite` bornes existe, mais `n` peut atteindre 40 : essayer tous les
  ensembles de carrefours ne termine pas.
- **`bornes_approchees(n, rues)`** : un placement d'au plus **deux fois** le minimum, en liste triée, en
  O(n + m). Il doit tenir sur des villes de 50 000 carrefours et 100 000 rues.

```python
rues = [(0, 1), (1, 2), (2, 3), (3, 0)]     # un carré
bornes_exactes(4, rues)                       # [0, 2] ou [1, 3]
len(bornes_approchees(4, rues)) <= 4          # True : le minimum vaut 2
```

Les listes reçues ne doivent pas être modifiées.
