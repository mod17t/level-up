## Ticket VOL-1153 · Les équipes de quai

Les robots sont numérotés de `0` à `n - 1`. Chaque paire `(u, v)` de la liste, avec `u != v`, est une paire de
robots **incompatibles**, qui doivent être dans des équipes différentes. Écris **`deux_equipes(n, incompatibles)`**
qui renvoie :

- `("equipes", camps)` si c'est possible, où `camps` est une liste de `n` valeurs `0` ou `1` qui sépare chaque
  paire incompatible ;
- sinon `("cycle", robots)` : une **preuve** d'impossibilité, sous la forme d'une liste de robots **distincts**
  `[r0, r1, …, rk-1]` de **longueur impaire**, où chaque robot est incompatible avec le suivant, et le dernier avec
  le premier.

```python
deux_equipes(4, [(0, 1), (1, 2), (2, 3), (3, 0)])   # ("equipes", [0, 1, 0, 1]), ou [1, 0, 1, 0]
deux_equipes(5, [(0, 1), (1, 2), (2, 0), (3, 4)])   # ("cycle", [0, 1, 2]), dans n'importe quel ordre valable
```

Le plan des quais a jusqu'à cinquante mille paires incompatibles, en plusieurs morceaux non reliés : en temps
linéaire, et sans récursion.
