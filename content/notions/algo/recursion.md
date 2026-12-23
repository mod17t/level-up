---
title: La récursion
level: 3
kind: conceptual
minutes: 7
summary: Une fonction qui s'appelle sur un problème plus petit, un cas de base qui arrête la descente, et la pile d'appels qui garde chaque appel en attente.
seeAlso: [algo.pile, algo.backtracking, algo.dfs]
---
## Deux ingrédients

Une fonction récursive résout un problème en s'appelant sur une **version plus petite** du même problème :

```python
def poids_total(zone):
    total = sum(zone["colis"])          # le travail de ce niveau
    for sous_zone in zone["sous_zones"]:
        total += poids_total(sous_zone)  # le même problème, plus petit
    return total
```

1. **Le cas de base** : une situation où la réponse est immédiate (ici, une zone sans sous-zone : la boucle ne
   tourne pas). Sans cas de base atteignable, la récursion ne s'arrête jamais.
2. **La progression** : chaque appel doit se rapprocher du cas de base (une sous-zone est plus petite que sa
   zone).

## La pile d'appels

Chaque appel en cours occupe un **cadre** sur la pile d'appels : ses variables locales et l'endroit où reprendre.
`poids_total(ville)` attend `poids_total(nord)`, qui attend `poids_total(gare)`… Le code écrit **après** l'appel
récursif s'exécute **à la remontée**, dans l'ordre inverse de la descente.

## La limite de Python

Python limite la profondeur à environ 1000 appels (`sys.getrecursionlimit()`) et lève `RecursionError`
au-delà. PHP n'a pas cette limite, mais une récursion sans fin finit par épuiser la mémoire
(`Allowed memory size … exhausted`) ; quand elle passe par une fonction interne comme `array_map` ou `usort`,
PHP 8.3 lève plutôt `Error: Maximum call stack size … reached. Infinite recursion?`. Dans les deux cas, le
correcteur de Level Up marque le test fautif « arrêté ici » et rejoue les autres tests. Pour une structure profonde (une chaîne de
10 000 éléments, une grille de 200 × 200 parcourue en profondeur), on remplace la pile d'appels par une **pile
explicite** :

```python
def poids_total(zone):
    total, a_voir = 0, [zone]
    while a_voir:
        z = a_voir.pop()
        total += sum(z["colis"])
        a_voir.extend(z["sous_zones"])
    return total
```

## Quand la choisir

- Les structures récursives (arbres, zones imbriquées, JSON) se parcourent naturellement en récursif.
- Les problèmes « essayer chaque choix » (backtracking) s'écrivent en récursif.
- Une récursion qui recalcule les mêmes sous-problèmes (Fibonacci naïf) est exponentielle : c'est le sujet de
  la mémoïsation (saison 16).
