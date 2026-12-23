---
title: Diviser pour régner
level: 3
kind: conceptual
minutes: 6
summary: Couper le problème en morceaux plus petits, les résoudre récursivement, combiner les réponses, et calculer le coût avec l'arbre des appels ou le théorème maître.
seeAlso: [algo.recursion, algo.sorting, algo.preuve]
---
## Le principe

1. **Diviser** le problème en sous-problèmes du même type, plus petits (souvent deux moitiés).
2. **Régner** : les résoudre récursivement ; les tout petits se résolvent directement.
3. **Combiner** leurs réponses en la réponse du problème entier.

Le tri fusion coupe la liste en deux, trie chaque moitié, puis fusionne les deux moitiés triées en O(n).

## Le coût : l'arbre des appels

On écrit le coût comme une **équation de récurrence**, puis on additionne le travail niveau par niveau :

| récurrence | exemple | niveaux × travail par niveau | coût |
|---|---|---|---|
| T(n) = T(n/2) + O(1) | recherche binaire | log n × 1 | O(log n) |
| T(n) = 2T(n/2) + O(n) | tri fusion | log n × n | O(n log n) |
| T(n) = 2T(n/2) + O(1) | maximum d'une liste coupée en deux | ≈ 2n appels × 1 | O(n) |
| T(n) = T(n - 1) + O(n) | tri rapide au pire (pivot extrême) | n × n | O(n²) |

Couper en **parts égales** donne log n niveaux ; ne retirer qu'un élément par appel en donne n.

## Le théorème maître

Pour **T(n) = a T(n/b) + O(nᵈ)** (a appels sur des parts de taille n/b, un travail O(nᵈ) pour découper et
combiner), le niveau i de l'arbre coûte nᵈ × (a/bᵈ)ⁱ. On compare a et bᵈ :

| cas | qui pèse le plus | coût | exemple |
|---|---|---|---|
| a < bᵈ | la racine | O(nᵈ) | 2T(n/2) + O(n²) → O(n²) |
| a = bᵈ | tous les niveaux autant | O(nᵈ log n) | tri fusion, recherche binaire |
| a > bᵈ | les feuilles, au nombre de n^(log_b a) | O(n^(log_b a)) | Karatsuba, 3T(n/2) + O(n) → O(n^1,58) |

Il ne s'applique qu'à des parts de même taille n/b : pour T(n − 1), on revient à l'arbre des appels.

## La borne du tri

Un tri qui ne fait que **comparer** des éléments doit distinguer les n! ordres possibles. Chaque comparaison a
deux issues : il en faut au moins log₂(n!) ≈ n log₂ n dans le pire cas. Le tri fusion atteint cette borne : on
ne fait pas mieux en comparant. Les tris par comptage y échappent en lisant les valeurs (petits entiers) au lieu
de les comparer.

## Les pièges

- Des morceaux qui se recouvrent : le travail est refait (c'est le terrain de la programmation dynamique).
- Une combinaison trop chère : T(n) = 2T(n/2) + O(n²) coûte O(n²), la division n'a rien gagné.
- Oublier le cas de base (liste de 0 ou 1 élément) : la récursion ne s'arrête pas.
