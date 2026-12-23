---
title: Le parcours en profondeur
level: 3
kind: procedural
minutes: 6
summary: Explorer un graphe en allant le plus loin possible avant de revenir, avec la récursion ou une pile ; composantes connexes, accessibilité, cycles.
seeAlso: [algo.pile, algo.recursion, algo.bfs]
---
## L'algorithme

```python
def atteignables(graphe, depart):
    vus = {depart}
    pile = [depart]
    while pile:
        sommet = pile.pop()
        for voisin in graphe[sommet]:
            if voisin not in vus:
                vus.add(voisin)
                pile.append(voisin)
    return vus
```

La seule différence avec le parcours en largeur : une **pile** à la place de la file. Cette version courte
visite les mêmes sommets qu'un parcours en profondeur, mais pas toujours dans le même ordre, car elle marque un
voisin dès qu'elle l'empile. Quand l'ordre compte (cycles, ordre de fin), on empile des paires
`(sommet, itérateur sur ses voisins)` : le sommet est terminé quand son itérateur est épuisé, et la pile est le
chemin en cours. La version récursive est plus courte, mais bute sur la limite de profondeur
de Python pour les grands graphes.

## Ce qu'il sert à faire

- **Composantes connexes** : lancer un parcours depuis chaque sommet pas encore vu ; chaque lancement découvre
  une composante.
- **Régions d'une grille** (quartiers, îlots) : la même chose sur un graphe implicite.
- **Détecter un cycle** dans un graphe orienté : trois états par sommet (pas vu, en cours, terminé) ; un arc
  vers un sommet « en cours » ferme un cycle.
- **Tri topologique** : l'ordre de fin des sommets, inversé, place chaque sommet avant ceux vers lesquels il
  pointe (variante de la méthode de Kahn).

## Largeur ou profondeur ?

- Le plus court chemin en nombre d'étapes : largeur.
- Savoir ce qui est atteignable, compter des régions : les deux conviennent ; la profondeur est souvent plus
  simple à écrire.
- L'ordre de visite diffère, le résultat (l'ensemble des atteignables) est le même.
