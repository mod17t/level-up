- **Fin exclue** : `[480, 540)` contient 539 mais pas 540. Les deux plages se touchent, sans se chevaucher.
- **`a < d && c < b`** : chacune commence avant que l'autre ne finisse. Avec `<=`, deux plages qui se touchent
  seraient signalées à tort.
- **`c > a && c < b`** ne regarde que le début de la seconde plage : `[c, d) = [400, 500)` chevauche
  `[480, 540)` sans que `c` soit dans `[a, b)`.
- **Le balayage** : la règle qui porte la fin la plus tardive a commencé avant (le tri l'assure) et finit après le
  début de la nouvelle règle : elles se chevauchent. Rien ne dit en revanche qu'elle chevauche **toutes** les
  autres.
