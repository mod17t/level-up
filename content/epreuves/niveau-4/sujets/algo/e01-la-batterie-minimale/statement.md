## La batterie minimale

Les robots de Volta se rechargent complètement à **chaque carrefour**. Entre deux carrefours, une rue demande une
certaine énergie, que la batterie doit pouvoir fournir d'une traite. Volta veut connaître la **plus petite capacité
de batterie** qui permet d'aller d'un carrefour à un autre, en choisissant le meilleur itinéraire.

- `capacite_minimale(n, rues, depart, arrivee)` : les carrefours sont numérotés de `0` à `n - 1` ; `rues` est une
  liste de triplets `(a, b, energie)`, à double sens, avec `energie` entier positif ou nul.
- Elle renvoie la plus petite capacité qui suffit, ou `None` si l'arrivée est inaccessible. Aller d'un carrefour à
  lui-même demande une capacité de 0.
- Jusqu'à 10 000 carrefours et 30 000 rues. Il peut y avoir plusieurs rues entre deux carrefours.

```python
capacite_minimale(4, [(0, 1, 5), (1, 3, 7), (0, 2, 9), (2, 3, 2)], 0, 3)  # 7 : 0 → 1 → 3
capacite_minimale(3, [(0, 1, 4)], 0, 2)                                     # None
```
