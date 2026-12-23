---
title: La SPL
level: 2
kind: procedural
minutes: 5
summary: Les structures de données fournies par PHP (piles, files, files de priorité, ensembles d'objets) et leurs pièges.
seeAlso: [php.generateurs]
---
## Ce qu'elle contient

| Classe | Rôle | Point d'attention |
|---|---|---|
| `SplStack` | pile (dernier entré, premier sorti) | `push`, `pop`, `top` |
| `SplQueue` | file (premier entré, premier sorti) | `enqueue`, `dequeue` |
| `SplPriorityQueue` | le plus prioritaire sort en premier | **pas d'ordre garanti à priorité égale** |
| `SplMinHeap`, `SplMaxHeap` | tas : le plus petit (ou grand) en tête | `insert`, `extract`, `top` |
| `SplObjectStorage` | ensemble d'objets, avec données associées | les objets servent de clés |
| `SplFixedArray` | tableau de taille fixe, indices entiers | moins de mémoire qu'un tableau PHP |

## Pourquoi pas un tableau PHP ?

Un tableau PHP fait tout, mais `array_shift` sur un grand tableau **renumérote** toutes les clés : c'est une
opération en O(n). `SplQueue::dequeue` est en O(1). Et une file de priorité maintenue par `sort` à chaque insertion
coûte O(n log n) là où un tas coûte O(log n).

## Le piège de `SplPriorityQueue`

À priorité égale, l'ordre de sortie n'est pas celui d'arrivée. Pour garantir « premier arrivé, premier servi » à
priorité égale, la priorité devient un tableau `[priorité, -numéro d'arrivée]` : PHP compare les tableaux élément
par élément.
