## Ce qui sert de la saison 15

Tu connais les parcours en largeur et en profondeur, le tri topologique, Dijkstra, l'union-find et Kruskal.
Cette étape les combine et les complète : Kruskal, que tu as écrit en saison 15, est un glouton (saison 16),
Prim en est l'autre version, et les composantes
fortement connexes sont deux parcours en profondeur bien ordonnés.

## Câbler au moindre coût

Des bornes, des liaisons possibles, chacune avec un coût. On veut que toutes les bornes soient reliées,
directement ou par d'autres bornes, pour un coût total minimal.

La solution n'a jamais de cycle : on pourrait retirer une liaison du cycle sans rien déconnecter. C'est donc
un **arbre couvrant** : `n - 1` liaisons qui touchent tous les sommets. On en cherche un de coût minimal.

## Kruskal

```python
def kruskal(n, liaisons):
    """liaisons : (cout, u, v) ; renvoie (cout total, liaisons choisies), ou None si non connexe."""
    chef = list(range(n))

    def racine(x):
        while chef[x] != x:
            chef[x] = chef[chef[x]]     # compression de chemin (saison 15)
            x = chef[x]
        return x

    total, choisies = 0, []
    for cout, u, v in sorted(liaisons):
        ru, rv = racine(u), racine(v)
        if ru != rv:
            chef[ru] = rv
            total += cout
            choisies.append((cout, u, v))
    return (total, choisies) if len(choisies) == n - 1 else None
```

Un glouton : la liaison la moins chère d'abord, sauf si ses deux bouts sont déjà reliés (elle fermerait un
cycle). O(E log E), le tri domine. Si l'on a choisi moins de `n - 1` liaisons, certaines bornes restent
isolées : le graphe n'est pas connexe.

**Pourquoi c'est juste.** Coupe les sommets en deux groupes ; la moins chère des liaisons qui traversent la
coupe fait partie d'un arbre couvrant minimal (sinon, l'ajouter à un arbre optimal crée un cycle qui traverse
la coupe une autre fois, par une liaison plus chère qu'on peut échanger contre elle). Quand Kruskal accepte
une liaison entre deux groupes séparés, c'est la moins chère qui les relie : il applique cette propriété à
chaque choix. C'est l'argument d'échange de la saison 16.

**Prim** fait grandir un seul arbre depuis un sommet, en prenant toujours la liaison la moins chère qui en
sort, avec un tas (et des entrées périmées, comme Dijkstra). Même coût avec un tas ; sur un graphe dense, sa version
sans tas, en O(V²), fait mieux.

**S'arrêter avant la fin.** Après avoir accepté `n - k` liaisons, il reste `k` groupes. Ce regroupement
maximise l'écart entre groupes : la plus petite liaison qui relie deux groupes différents est la prochaine
que Kruskal aurait acceptée.

## Les sens uniques

Dans un graphe **orienté**, `u` et `v` sont dans la même **composante fortement connexe** si l'on peut aller
de `u` à `v` **et** de `v` à `u`. Chaque sommet est dans exactement une composante, parfois seul.

En remplaçant chaque composante par un sommet, on obtient le **graphe condensé**. Il n'a pas de cycle (un
cycle fusionnerait des composantes), donc il a des **sources** (aucune flèche n'y entre) et des **puits**
(aucune n'en sort). Un robot qui entre dans un puits n'en ressort jamais.

## Kosaraju

1. Un parcours en profondeur de tout le graphe note chaque sommet au moment où il **se termine**.
2. On inverse toutes les flèches.
3. On prend les sommets par fin **décroissante** ; chaque sommet pas encore vu lance un parcours dans le
   graphe inversé, et tout ce qu'il atteint forme une composante.

Le sommet qui finit en dernier est dans une composante source du graphe condensé. Une fois les flèches
inversées, elle devient un puits : le parcours lancé depuis elle ne peut pas en sortir, et ne ramasse
qu'elle. Les composantes suivantes sont trouvées dans l'ordre, et les flèches vers celles déjà vues sont
ignorées.

## Sans récursion

Un plan de dix mille carrefours peut contenir un chemin de dix mille carrefours : une récursion épuiserait
la pile. Pour noter l'ordre de **fin**, il faut savoir quand un sommet a épuisé ses voisins. On garde dans la
pile un itérateur sur les voisins de chaque sommet :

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
            else:                           # aucun break : tous les voisins sont vus
                pile.pop()
                ordre.append(sommet)
    return ordre
```

L'itérateur reprend là où il s'était arrêté : chaque flèche est lue une seule fois, O(V + E). Le second
parcours, lui, n'a pas besoin de l'ordre de fin : une pile simple suffit.
