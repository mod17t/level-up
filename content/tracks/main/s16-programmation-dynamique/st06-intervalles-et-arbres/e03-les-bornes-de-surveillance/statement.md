## Ticket VOL-1463 · Les bornes de surveillance

Le réseau de la nouvelle ville est un **arbre** : `n` carrefours numérotés de `0` à `n - 1`, reliés par
`n - 1` rues `(a, b)`, sans aucun cycle, et tous reliés entre eux. Poser une borne de surveillance au carrefour
`i` coûte `couts[i]` (un entier strictement positif). Une borne surveille son carrefour et tous les carrefours
**voisins**, reliés par une rue.

Écris **`surveillance(n, rues, couts)`**, pour `n >= 1` : le coût total minimal d'un ensemble de bornes qui
surveille **tous** les carrefours.

```python
surveillance(3, [(0, 1), (1, 2)], [1, 1, 1])        # 1 : une borne au milieu
surveillance(3, [(0, 1), (1, 2)], [1, 10, 1])       # 2 : une borne à chaque bout
surveillance(1, [], [5])                             # 5
```

La ville compte jusqu'à cent mille carrefours, et une rue peut être citée dans les deux sens `(a, b)` ou
`(b, a)`. Poser des bornes au jugé (aux voisins des impasses, par exemple) ne donne pas le coût minimal dès que
les coûts diffèrent. Aucune liste reçue ne doit être modifiée, et rien ne doit être récursif : un réseau peut
être une seule longue avenue.
