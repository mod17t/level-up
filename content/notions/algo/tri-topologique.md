---
title: Le tri topologique
level: 3
kind: procedural
minutes: 6
summary: Ordonner des tâches qui dépendent les unes des autres pour que chacune passe après ses prérequis ; impossible s'il y a un cycle.
seeAlso: [algo.dfs, algo.tas]
---
## Le problème

Des mises à jour dépendent d'autres mises à jour : le pilote moteur avant le module de navigation, la carte
avant le planificateur. On cherche un ordre où chaque tâche passe **après** toutes ses dépendances. Le graphe
est orienté : un arc `a → b` signifie « a avant b ».

## L'algorithme de Kahn

```python
from collections import deque


def ordre(taches, arcs):
    entrants = {t: 0 for t in taches}
    suivants = {t: [] for t in taches}
    for a, b in arcs:
        suivants[a].append(b)
        entrants[b] += 1
    prets = deque(t for t in taches if entrants[t] == 0)
    resultat = []
    while prets:
        t = prets.popleft()
        resultat.append(t)
        for s in suivants[t]:
            entrants[s] -= 1
            if entrants[s] == 0:
                prets.append(s)
    if len(resultat) < len(taches):
        raise ValueError("cycle de dépendances")
    return resultat
```

1. Compter pour chaque tâche ses dépendances non faites (degré entrant).
2. Les tâches à 0 sont prêtes ; en prendre une, et retirer un à chacune de ses suivantes.
3. Si des tâches restent à la fin, elles forment (ou attendent) un **cycle** : aucun ordre n'existe.

## Avec un parcours en profondeur

Autre méthode : un parcours en profondeur avec pile de paires `(sommet, itérateur)`, qui note chaque sommet au
moment où il est **terminé**. Un sommet n'est terminé qu'après tout ce vers quoi il pointe : l'ordre de fin,
inversé, est un ordre topologique. Un arc vers un sommet « en cours » révèle un cycle.

## Plusieurs ordres valides

Quand plusieurs tâches sont prêtes en même temps, l'ordre n'est pas unique. Pour un résultat déterministe
(le plus petit dans l'ordre alphabétique d'abord), remplacer la file par un tas (`heapq`).

## Coût

O(S + A) avec une file, O((S + A) log S) avec un tas.
