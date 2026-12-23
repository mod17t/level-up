## Les itinéraires les plus courts

Pour répartir le trafic de ses robots, Volta veut savoir non seulement combien de temps prend le trajet le plus
rapide entre deux carrefours, mais aussi **combien d'itinéraires différents** atteignent ce temps : s'il y en a
plusieurs, les robots peuvent se les partager.

- `itineraires(n, rues, depart, arrivee)` : les carrefours sont numérotés de `0` à `n - 1` ; `rues` est une liste de
  triplets `(a, b, minutes)`, à double sens, avec `minutes` entier strictement positif. Deux rues différentes peuvent
  relier les deux mêmes carrefours : ce sont deux itinéraires différents.
- Elle renvoie un couple `(temps, nombre)` : le temps minimal pour aller de `depart` à `arrivee`, et le nombre
  d'itinéraires qui prennent exactement ce temps, **modulo 1 000 000 007** (il peut y en avoir énormément). Elle
  renvoie `None` si l'arrivée est inaccessible. Aller d'un carrefour à lui-même prend 0 minute, par un seul
  itinéraire.
- Jusqu'à 20 000 carrefours et 60 000 rues.

```python
itineraires(4, [(0, 1, 5), (0, 2, 3), (2, 1, 2), (1, 3, 4)], 0, 3)  # (9, 2) : 0 → 1 → 3 et 0 → 2 → 1 → 3
itineraires(3, [(0, 1, 4)], 0, 2)                                   # None
```
