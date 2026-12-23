---
title: La programmation dynamique sur intervalles et sur arbres
level: 3
kind: procedural
minutes: 8
summary: Deux formes de tables pour les problèmes difficiles, l'une indexée par un morceau contigu de liste et remplie par longueur croissante, l'autre portée par les nœuds d'un arbre et remplie des feuilles vers la racine.
seeAlso: [algo.tabulation, algo.memoisation, algo.bfs]
---
## Avant de coder

Écrire en français l'**état** (ce que vaut une case), la **récurrence** (et pourquoi elle n'oublie aucun cas),
l'**ordre de remplissage** et le **coût**. Puis comparer le programme à une recherche exhaustive sur de petits
cas tirés au hasard.

## Sur intervalles

- **État** : `t[i][j]`, la meilleure valeur pour le morceau de i à j.
- **Récurrence** : on essaie chaque point de coupe k, choisi pour que les deux morceaux restants ne
  s'influencent plus (souvent la **dernière** opération du morceau, rarement la première).
- **Ordre** : par longueur croissante.
- **Coût** : n²/2 cases × n coupes, O(n³).

Exemple : fusionner des lots voisins au moindre coût, `t[i][j] = min sur k (t[i][k] + t[k + 1][j]) + poids(i..j)`.

## Sur un arbre

- **État** : un ou plusieurs nombres par nœud, pour son sous-arbre, selon une question sur le nœud (choisi ou
  non, surveillé ou non…).
- **Récurrence** : on combine les états des enfants, dont les sous-arbres sont indépendants une fois fixé le
  sort du nœud.
- **Ordre** : l'ordre inverse d'un parcours en largeur depuis la racine, sans récursion.
- **Coût** : O(n).

Exemple : choisir des nœuds sans deux voisins, pour un gain maximal :
`avec[v] = gain[v] + Σ sans[e]`, `sans[v] = Σ max(avec[e], sans[e])`. Si la décision d'un nœud dépend d'une
information que ses états ne disent pas (« un enfant me surveille-t-il ? »), on ajoute un état.
