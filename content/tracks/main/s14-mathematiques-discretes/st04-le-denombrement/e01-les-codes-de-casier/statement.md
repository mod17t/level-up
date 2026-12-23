## Exemple commenté : compter sans énumérer

```python
def binomial(n, k):
    """C(n, k) par le produit, en divisant au fur et à mesure."""
    if k < 0 or k > n:
        return 0
    r = 1
    for i in range(k):
        r = r * (n - i) // (i + 1)        # r vaut maintenant C(n, i + 1)
    return r


def rangements_bornes(n, quais, capacite):
    """Répartitions de n colis identiques sur des quais d'au plus `capacite` colis."""
    total = 0
    for i in range(quais + 1):
        reste = n - i * (capacite + 1)    # i quais choisis reçoivent d'office capacite + 1 colis
        if reste < 0:
            break
        termes = binomial(quais, i) * binomial(reste + quais - 1, quais - 1)
        total += termes if i % 2 == 0 else -termes
    return total


print(binomial(10, 3))                 # 120
print(rangements_bornes(6, 3, 10))     # 28 : aucune borne n'est atteinte, C(8, 2)
print(rangements_bornes(6, 3, 2))      # 1 : seulement (2, 2, 2)
```

- `binomial` : multiplier par `n − i` puis diviser par `i + 1` fait passer de C(n, i) à C(n, i + 1) ; la division
  tombe toujours juste, et les nombres restent aussi petits que possible.
- `rangements_bornes` : sans borne, les **étoiles et les barres** donnent `C(n + quais − 1, quais − 1)`. On
  retire les répartitions où un quai dépasse : pour en forcer i, on y met d'office `capacite + 1` colis et on
  répartit le reste librement. L'**inclusion-exclusion** alterne les signes pour ne compter chaque répartition
  fautive qu'une fois au total.
- Le **complément** est souvent plus simple : « au moins un 7 » = tous les codes − ceux sans aucun 7.
