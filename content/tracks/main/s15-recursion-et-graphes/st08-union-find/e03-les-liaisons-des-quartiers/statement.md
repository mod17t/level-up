## Ticket VOL-1302 · Les liaisons des quartiers

Un nouveau quartier de Volta n'a encore aucune voie pour les robots. Ses carrefours sont numérotés de `0` à
`n - 1`, et le service travaux propose des liaisons possibles `(a, b, cout)` entre deux carrefours. Écris
**`arbre_couvrant(n, liaisons)`**, pour `n >= 1` :

- elle renvoie `(cout_total, retenues)` : `retenues` est une liste de liaisons **prises dans `liaisons`** qui
  relie tous les carrefours, directement ou non, pour le plus petit coût total possible, et `cout_total` la
  somme de leurs coûts ;
- elle renvoie `None` si aucun choix de liaisons ne relie tout le quartier.

S'il y a plusieurs choix optimaux, n'importe lequel convient. Une liaison peut relier un carrefour à lui-même,
et deux liaisons peuvent relier les mêmes carrefours. Les coûts sont des entiers, éventuellement nuls.

```python
arbre_couvrant(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4), (1, 3, 5)])
# (7, [(0, 1, 1), (1, 2, 2), (2, 3, 4)])
arbre_couvrant(3, [(0, 1, 5)])      # None : le carrefour 2 reste isolé
arbre_couvrant(1, [])               # (0, [])
```

Le quartier a jusqu'à vingt mille carrefours et cent mille liaisons proposées. La liste reçue ne doit pas être
modifiée.
