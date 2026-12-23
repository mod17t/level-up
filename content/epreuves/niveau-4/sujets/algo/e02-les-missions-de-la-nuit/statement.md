## Les missions de la nuit

La nuit, un robot de Volta peut accepter des missions ponctuelles : chacune a un début, une fin et une prime. Le
robot ne fait qu'une mission à la fois, et une mission acceptée est faite en entier. Volta veut la **prime totale
maximale** que le robot peut gagner en une nuit.

- `meilleure_prime(missions)` reçoit une liste de triplets `(debut, fin, prime)`, en minutes, avec `debut < fin` et
  une prime positive, dans n'importe quel ordre.
- Une mission qui finit à la minute `t` laisse le robot libre pour une mission qui commence à `t`.
- Elle renvoie la prime totale maximale (0 s'il n'y a aucune mission).
- Jusqu'à 20 000 missions.

```python
meilleure_prime([(0, 60, 50), (30, 90, 80), (60, 120, 40)])  # 90 : la première et la troisième
meilleure_prime([])                                          # 0
```
