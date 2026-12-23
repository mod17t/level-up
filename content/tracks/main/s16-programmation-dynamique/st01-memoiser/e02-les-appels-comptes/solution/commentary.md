- `sauts` naïf : le nombre d'appels pour `n` vaut 1 plus celui de `n - 1` et de `n - 2` : 1, 1, 3, 5, 9, 15, 25.
  Il grandit comme la valeur elle-même, exponentiellement.
- `sauts_memo(6)` exécute son corps une fois pour chaque valeur de 0 à 6 : 7 appels comptés. `sauts_memo(8)`
  réutilise le cache, qui survit entre deux appels de l'extérieur : seuls 7 et 8 sont nouveaux, 9 au total.
- `etapes(4)` descend toujours par le premier appel (`n - 1`) jusqu'à 1, puis calcule 0. En remontant, les
  seconds appels (`n - 2`) trouvent leur valeur déjà calculée : « lu 1 », puis « lu 2 ».
