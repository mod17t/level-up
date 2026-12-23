## Ticket VOL-1143 · La synchronisation des bornes

Chaque borne repasse par sa position de référence à intervalles réguliers. Une borne décrite par `(r, m)` y
est aux instants `x` tels que `x ≡ r (mod m)`. Écris **`restes_chinois(congruences)`** qui, pour une liste de
couples `(r, m)` avec `m >= 1` et `r` entier quelconque :

- renvoie `(x, M)` où `M` est le PPCM de tous les `m`, et `x` le plus petit instant `>= 0` qui vérifie toutes les
  congruences (les solutions sont alors exactement les `x + k·M`) ;
- renvoie `None` si aucun instant ne convient.

```python
restes_chinois([(2, 3), (3, 5), (2, 7)])   # (23, 105)
restes_chinois([(1, 6), (4, 10)])          # None : 1 et 4 n'ont pas la même parité
restes_chinois([(1, 6), (7, 10)])          # (7, 30)
restes_chinois([(-1, 4)])                  # (3, 4)
restes_chinois([])                         # (0, 1) : tous les instants conviennent
```

Les modules ne sont **pas** forcément premiers entre eux. Le réseau compte jusqu'à mille bornes, avec des cycles
jusqu'à 10⁹ : énumérer les instants est impossible.
