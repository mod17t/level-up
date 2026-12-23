## Ticket VOL-1112 · Les recharges sans limite

`recharges.py` contient la fonction `recharge(n)` de l'exemple, qui recopie la preuve par récurrence forte et
plante pour les longues durées. Écris :

- **`decomposer(n)`** : pour tout entier `n >= 0`, un couple `(a, b)` d'entiers positifs ou nuls avec
  `3a + 5b == n`, ou `None` si c'est impossible. Les durées vont jusqu'à 10¹⁵ minutes : pas de récursion, et un
  nombre d'opérations qui ne dépend pas de `n`.
- **`montants_impossibles(a, b)`** : pour des blocs de `a` et `b` minutes (`a, b >= 1`), la liste **triée** des
  durées strictement positives impossibles à composer. S'il y en a une infinité, lève `ValueError`.

```python
decomposer(14)                    # (3, 1), ou toute autre réponse juste
decomposer(7)                     # None
montants_impossibles(3, 5)        # [1, 2, 4, 7]
montants_impossibles(4, 6)        # ValueError : aucune durée impaire n'est possible
```

Pour `montants_impossibles`, les blocs peuvent aller jusqu'à quelques centaines de minutes.
