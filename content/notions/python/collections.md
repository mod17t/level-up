---
title: Listes, dictionnaires et compréhensions
level: 3
kind: procedural
minutes: 8
summary: Les quatre collections de Python (list, tuple, dict, set), le découpage, le tri par clé, et les compréhensions qui remplacent la plupart des boucles d'accumulation.
seeAlso: [php.arrays, python.bases, python.iterateurs]
---
## Quatre collections

| Collection | Écriture | Ordonnée | Modifiable | Usage |
|---|---|---|---|---|
| `list` | `[3, 1, 2]` | oui | oui | une suite d'éléments |
| `tuple` | `(48.85, 2.35)` | oui | **non** | un enregistrement fixe, une clé composée |
| `dict` | `{"R-07": 82}` | oui (ordre d'insertion) | oui | associer une clé à une valeur |
| `set` | `{"nord", "sud"}` | non | oui | appartenance rapide, doublons retirés |

Une clé de `dict` ou un élément de `set` doit être **hachable** (immuable) : un tuple oui, une liste non.

## Accès et découpage

```python
robots[0], robots[-1]      # premier, dernier
robots[1:3]                # du 2e au 3e (la fin est exclue) : une NOUVELLE liste
robots[::-1]               # à l'envers
charges.get("R-99", 0)     # valeur par défaut au lieu de KeyError
for i, r in enumerate(robots, start=1): ...
for zone, poids in zip(zones, poids): ...
for robot, charge in charges.items(): ...
```

## Trier

`sorted(xs)` renvoie une nouvelle liste ; `xs.sort()` trie sur place et renvoie `None`. Le paramètre `key`
donne la valeur à comparer :

```python
sorted(colis, key=lambda c: (-c.priorite, c.poids, c.id))
```

Un tuple se compare élément par élément : priorité décroissante (le signe moins), puis poids croissant, puis
identifiant pour départager. Le tri de Python est **stable** : deux éléments égaux gardent leur ordre.

## Compréhensions

```python
lourds = [c.id for c in colis if c.poids > 5]
par_id = {r.id: r for r in robots}
zones = {c.zone for c in colis}
total = sum(c.poids for c in colis)        # sans crochets : un générateur, rien n'est stocké
```

Lis-la comme une phrase : « l'id de chaque colis, pour les colis de plus de 5 kg ». Au-delà d'un `for` et d'un
`if`, une boucle classique est plus lisible.

## Compter et regrouper

```python
from collections import Counter, defaultdict

Counter(c.zone for c in colis).most_common(3)   # [('nord', 12), ('gare', 9), ...]

par_zone = defaultdict(list)
for c in colis:
    par_zone[c.zone].append(c)                  # pas besoin de tester si la clé existe
```

## Copier ou partager

`b = a` ne copie rien : `a` et `b` désignent **la même** liste. `a[:]`, `list(a)` ou `a.copy()` copient le
premier niveau ; `copy.deepcopy(a)` copie tout. Piège classique : `[[0] * 3] * 3` crée trois fois la même
ligne.
