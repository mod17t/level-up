---
title: La théorie des graphes
level: 3
kind: conceptual
minutes: 14
summary: Le vocabulaire des graphes et les théorèmes qui servent en algorithmique, avec leur preuve - lemme des poignées de main, arbres, graphes bipartis et cycles impairs, chemins et cycles eulériens, coloration.
seeAlso: [algo.bfs, algo.dfs, maths.recurrence]
---
## Vocabulaire

Un graphe a des **sommets** et des **arêtes** (orientées ou non). Le **degré** d'un sommet est son nombre
d'arêtes. Un **chemin** enchaîne des arêtes ; un **cycle** revient à son départ. Un graphe est **connexe** si
tout sommet atteint tout autre.

## Le lemme des poignées de main

La somme des degrés vaut **deux fois** le nombre d'arêtes (chaque arête compte une fois à chaque bout).
Conséquence : le nombre de sommets de degré impair est **pair**.

## Les arbres

Pour un graphe à n sommets, ces propriétés sont équivalentes : connexe et sans cycle ; connexe avec n − 1 arêtes ;
sans cycle avec n − 1 arêtes ; un unique chemin entre deux sommets. La preuve se fait par récurrence en retirant
une **feuille** (un arbre fini d'au moins deux sommets en a au moins deux).

## Graphes bipartis

Un graphe est **biparti** (ses sommets se répartissent en deux camps, chaque arête allant d'un camp à l'autre)
**si et seulement si** il n'a **aucun cycle de longueur impaire**. Un parcours en largeur colorie par parité de
distance ; une arête entre deux sommets de même couleur ferme un cycle impair, qui **prouve** l'impossibilité.
Un algorithme qui renvoie soit une solution, soit une preuve qu'il n'y en a pas, fournit un **certificat** dans
les deux cas.

## Chemins et cycles eulériens

Passer **une fois par chaque arête** :

- un **cycle** eulérien existe si et seulement si le graphe (ses arêtes) est connexe et **tous** les degrés sont
  pairs ;
- un **chemin** eulérien (non fermé), si et seulement s'il est connexe et a **exactement deux** sommets de degré
  impair, ses deux extrémités.

L'algorithme de Hierholzer le construit en O(m) : partir, suivre des arêtes inutilisées jusqu'à être bloqué,
puis greffer des cycles aux sommets qui ont encore des arêtes libres. Passer une fois par chaque **sommet**
(hamiltonien) est, lui, NP-complet.

## Coloration

Colorier les sommets pour que deux voisins diffèrent. Deux couleurs : biparti, facile. Trois : NP-complet. Un
glouton qui donne à chaque sommet la plus petite couleur libre utilise au plus (degré maximal + 1) couleurs.
