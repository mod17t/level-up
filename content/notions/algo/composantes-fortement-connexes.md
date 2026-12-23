---
title: Les composantes fortement connexes
level: 3
kind: procedural
minutes: 9
summary: Dans un graphe orienté, les groupes de sommets qui s'atteignent tous mutuellement ; deux parcours en profondeur (Kosaraju) les trouvent en O(V + E), et le graphe des groupes est sans cycle.
seeAlso: [algo.dfs, algo.tri-topologique, algo.pile]
---
## La définition

Dans un graphe **orienté** (des rues à sens unique), `u` et `v` sont dans la même composante fortement
connexe si l'on peut aller de `u` à `v` **et** de `v` à `u`. Chaque sommet appartient à exactement une
composante, parfois réduite à lui-même.

En remplaçant chaque composante par un seul sommet, on obtient le **graphe condensé**, qui n'a jamais de
cycle : un cycle entre deux composantes les fusionnerait. On peut donc le trier topologiquement.

## L'algorithme de Kosaraju

1. Un parcours en profondeur de tout le graphe, qui note chaque sommet au moment où il **se termine** (tous
   ses voisins explorés).
2. On **inverse** toutes les arêtes.
3. On prend les sommets par ordre de fin **décroissant** ; chaque sommet pas encore vu lance un parcours dans
   le graphe inversé, et tout ce que ce parcours atteint forme une composante.

Pourquoi : le sommet qui finit en dernier est dans une composante « source » du graphe condensé. Dans le
graphe inversé, elle devient un puits : le parcours lancé depuis elle ne peut pas en sortir.

## Sans récursion

Un graphe de quelques milliers de sommets peut avoir un chemin aussi long ; la récursion épuiserait la pile.
Le parcours avec ordre de fin se fait avec une pile de couples `(sommet, itérateur sur ses voisins)` :

```python
def ordre_de_fin(n, voisins):
    vu, ordre = [False] * n, []
    for depart in range(n):
        if vu[depart]:
            continue
        vu[depart] = True
        pile = [(depart, iter(voisins[depart]))]
        while pile:
            sommet, suite = pile[-1]
            for v in suite:
                if not vu[v]:
                    vu[v] = True
                    pile.append((v, iter(voisins[v])))
                    break
            else:
                pile.pop()
                ordre.append(sommet)
    return ordre
```

Le `for … else` : le `else` ne s'exécute que si la boucle n'a pas été interrompue par `break`, c'est-à-dire
quand tous les voisins ont été vus. L'itérateur reprend là où il s'était arrêté : chaque arête est lue une
fois.

## À quoi ça sert

- Repérer les quartiers dont on ne peut plus sortir (une composante sans arête sortante dans le graphe
  condensé).
- Le nombre minimal de rues à sens unique à ajouter pour que tout soit accessible depuis partout :
  `max(sources, puits)` du graphe condensé, s'il a plus d'une composante.
- Résoudre 2-SAT, détecter les dépendances circulaires entre modules.

L'algorithme de **Tarjan** fait la même chose en un seul parcours, avec des numéros de découverte.
