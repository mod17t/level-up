## Le classement des envois

L'écran du centre affiche en permanence les `k` envois les plus lourds de la journée. Les envois arrivent un par
un, et l'écran se rafraîchit très souvent.

- `Classement(k)` crée un classement vide (`k >= 1`).
- `ajouter(poids)` enregistre un envoi (un entier).
- `top()` renvoie la liste des `k` plus grands poids reçus, **du plus lourd au plus léger** (moins de `k` s'il y a
  eu moins de `k` envois). Les poids égaux apparaissent autant de fois qu'ils ont été reçus.
- Une journée compte jusqu'à 100 000 envois et autant d'appels à `top()`, avec `k` d'au plus 10.

```python
c = Classement(3)
for p in [5, 1, 9, 3, 9]:
    c.ajouter(p)
c.top()      # [9, 9, 5]
```
