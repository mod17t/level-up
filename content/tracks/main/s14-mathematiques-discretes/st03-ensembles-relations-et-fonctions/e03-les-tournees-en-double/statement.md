## Ticket VOL-1123 · Les tournées en double

Une tournée est un tuple d'identifiants d'arrêts, parcourus dans l'ordre puis **retour au premier**. Deux
tournées sont **la même** si l'une s'obtient à partir de l'autre en changeant de point de départ, en la
parcourant dans l'autre sens, ou les deux. Un arrêt peut apparaître plusieurs fois dans une tournée.

- **`forme_canonique(tournee)`** : un tuple qui ne dépend que de la tournée « à ces changements près » : deux
  tournées ont la même forme canonique **si et seulement si** elles sont la même.
- **`regrouper(tournees)`** : les indices des tournées, regroupés par tournée identique. Chaque groupe est une
  liste croissante, et les groupes sont rangés par leur premier indice.

```python
forme_canonique((3, 1, 2)) == forme_canonique((1, 2, 3)) == forme_canonique((2, 1, 3))   # True
forme_canonique((1, 2, 3, 4)) == forme_canonique((1, 3, 2, 4))                            # False

regrouper([(1, 2, 3), (4, 5), (3, 2, 1), (5, 4), (1, 3, 2, 4)])   # [[0, 2], [1, 3], [4]]
```

Le registre compte quelques milliers de tournées d'une trentaine d'arrêts au plus.
