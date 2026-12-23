## Un ordre qui respecte les dépendances

Chaque module déclare ce dont il dépend :

```python
dependances = {
    "moteurs": [],
    "capteurs": [],
    "carte": [],
    "navigation": ["moteurs", "capteurs"],
    "planificateur": ["carte", "navigation"],
}
```

On cherche un ordre où chaque module passe **après** toutes ses dépendances. Vu comme un graphe orienté, une
dépendance `navigation` ← `moteurs` est un arc `moteurs → navigation` : « moteurs avant navigation ». Un tel
ordre s'appelle un **tri topologique**. Il existe si et seulement si le graphe n'a pas de cycle.

## L'algorithme de Kahn

1. Pour chaque module, compter ses dépendances non encore déployées : son **degré entrant**.
2. Les modules à 0 sont **prêts**. En déployer un ; pour chacun des modules qui dépendent de lui, retirer 1 au
   degré. Ceux qui tombent à 0 deviennent prêts.
3. Recommencer jusqu'à ce qu'il n'y ait plus de module prêt.

```python
from collections import deque


def ordre(dependances):
    restant = {m: len(deps) for m, deps in dependances.items()}
    suivants = {m: [] for m in dependances}
    for m, deps in dependances.items():
        for d in deps:
            suivants[d].append(m)
    prets = deque(m for m, n in restant.items() if n == 0)
    resultat = []
    while prets:
        m = prets.popleft()
        resultat.append(m)
        for s in suivants[m]:
            restant[s] -= 1
            if restant[s] == 0:
                prets.append(s)
    if len(resultat) < len(dependances):
        raise ValueError("cycle de dépendances")
    return resultat
```

Chaque module et chaque dépendance sont traités une fois : O(S + A).

## Le cycle

Si `navigation` dépend de `carte` et `carte` de `navigation`, aucun des deux n'atteint jamais 0. Les modules
restants à la fin sont ceux du cycle **et** ceux qui en dépendent, directement ou non. Kahn ne donne pas
seulement « il y a un cycle » : il dit quels modules sont bloqués.

## Un ordre unique

Quand plusieurs modules sont prêts en même temps, n'importe lequel convient : il y a souvent plusieurs ordres
valides. Pour un résultat reproductible (et des tests stables), on prend toujours le plus petit par ordre
alphabétique : la file devient un **tas**.

```python
import heapq

prets = [m for m, n in restant.items() if n == 0]
heapq.heapify(prets)
# … m = heapq.heappop(prets) … heapq.heappush(prets, s)
```

## Des vagues

Pour déployer en parallèle, on peut regrouper : la **vague 1** contient tous les modules prêts au départ, la
vague 2 ceux qui deviennent prêts quand toute la vague 1 est faite, etc. Le nombre de vagues est la longueur
de la plus longue chaîne de dépendances : c'est le temps minimal du déploiement si chaque module prend une
étape.
