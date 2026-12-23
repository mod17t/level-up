## Exemple commenté : l'ordre de déploiement

```python
import heapq

DEPENDANCES = {
    "planificateur": ["carte", "navigation"],
    "navigation": ["moteurs", "capteurs"],
    "moteurs": [],
    "carte": [],
    "capteurs": [],
}


def ordre(dependances):
    restant = {m: len(deps) for m, deps in dependances.items()}
    suivants = {m: [] for m in dependances}
    for m, deps in dependances.items():
        for d in deps:
            suivants[d].append(m)
    prets = [m for m, n in restant.items() if n == 0]
    heapq.heapify(prets)
    resultat = []
    while prets:
        m = heapq.heappop(prets)
        resultat.append(m)
        for s in suivants[m]:
            restant[s] -= 1
            if restant[s] == 0:
                heapq.heappush(prets, s)
    if len(resultat) < len(dependances):
        raise ValueError(f"cycle : {sorted(set(dependances) - set(resultat))}")
    return resultat
```

1. `restant` : pour chaque module, le nombre de dépendances pas encore déployées.
2. `suivants` : le graphe dans l'autre sens, module → modules qui dépendent de lui. C'est lui qu'on parcourt
   après chaque déploiement.
3. Le tas sort toujours le plus petit module prêt : l'ordre est unique.
4. Un module entre dans le tas au moment exact où sa dernière dépendance est déployée.
5. S'il reste des modules à la fin, ils sont bloqués par un cycle ; le message les nomme.
