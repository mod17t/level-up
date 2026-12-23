## Ticket VOL-1571 · Les équipes sans conflit

Deux outils manquent avant le chantier des bornes.

- **`verifier_couverture(n, rues, bornes, k)`** : les carrefours sont numérotés de `0` à `n - 1`, chaque rue est
  une paire `(u, v)` avec `u != v`. Renvoie `True` si `bornes` est un placement valable d'au plus `k` bornes :
  des carrefours **distincts**, tous entre `0` et `n - 1`, et chaque rue a une borne à au moins un de ses bouts.
  En temps O(n + m).

- **`plus_grand_groupe(n, affinites)`** : chaque affinité `(u, v)` dit que les robots `u` et `v` travaillent bien
  ensemble (une même paire peut apparaître plusieurs fois, dans un ordre ou dans l'autre). Un **groupe** est un
  ensemble de robots tous liés deux à deux par une affinité. Renvoie un plus grand groupe, en liste triée (une
  liste vide si `n` vaut 0).

`equipes.py` contient déjà **`plus_grande_equipe(n, conflits)`**, qui renvoie un plus grand ensemble de robots sans
aucun conflit deux à deux. Ne la modifie pas : `plus_grand_groupe` doit l'appeler, sur une instance que tu
construis, puis renvoyer sa réponse sans autre recherche.

```python
verifier_couverture(4, [(0, 1), (1, 2), (2, 3)], [1, 2], 2)   # True
verifier_couverture(4, [(0, 1), (1, 2), (2, 3)], [1], 2)      # False : la rue (2, 3) n'a pas de borne
plus_grand_groupe(4, [(0, 1), (1, 2), (0, 2), (2, 3)])        # [0, 1, 2]
```
