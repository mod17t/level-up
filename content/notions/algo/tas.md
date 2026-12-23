---
title: Le tas binaire
level: 2
kind: procedural
minutes: 6
summary: Un arbre presque complet rangé dans un tableau, où chaque parent est plus petit que ses enfants ; ajout et retrait du minimum en O(log n).
seeAlso: [php.spl, algo.arbre-binaire]
---
## La règle

Un **tas min** est un arbre binaire rempli niveau par niveau, de gauche à droite, où chaque parent est plus petit
ou égal à ses enfants. Le minimum est donc toujours à la racine. Rien n'est garanti entre frères : un tas n'est
pas trié.

## Rangé dans un tableau

Pas besoin de nœuds : l'arbre se range dans un tableau, niveau par niveau.

| Case | Parent | Enfant gauche | Enfant droit |
|---|---|---|---|
| `i` | `intdiv(i - 1, 2)` | `2i + 1` | `2i + 2` |

## Les deux opérations

- **Ajouter** : mettre la valeur à la fin, puis la faire **remonter** tant qu'elle est plus petite que son parent
  (échange). Au plus une remontée par niveau : O(log n).
- **Retirer le minimum** : prendre la racine, mettre le dernier élément à sa place, puis le faire **descendre** en
  l'échangeant avec le plus petit de ses enfants tant qu'il est plus grand. O(log n).

## Construire un tas en O(n)

Pour ranger n valeurs reçues d'un coup, inutile de les insérer une par une (O(n log n)). On fait **descendre**
chaque case qui a un enfant, de la dernière (`intdiv(n, 2) - 1`) jusqu'à la racine : chaque sous-arbre devient un
tas avant que son parent ne descende. Le coût est **O(n)** : la moitié des cases sont des feuilles (aucun travail),
un quart descend d'au plus 1 niveau, un huitième d'au plus 2… et la somme n/4 + 2n/8 + 3n/16 + … reste sous n.

## Le tri par tas

Construire le tas en O(n), puis retirer le minimum n fois : **O(n log n)**, même dans le pire cas. En place, on
utilise un tas max : la racine part en fin de tableau, le tas rétrécit d'une case, la nouvelle racine descend.

## Les usages

- **File de priorité** : c'est la structure sous `SplPriorityQueue`.
- **Les k plus grands d'un flux** : garder un tas min de taille k. Chaque nouvel élément plus grand que le minimum
  le remplace. O(n log k) au lieu de trier tout le flux en O(n log n), et seulement k éléments en mémoire.
- **Fusionner k listes triées**, l'algorithme de Dijkstra (saison 15), l'ordonnancement de tâches.
