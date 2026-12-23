---
title: Lire un message d'erreur et une trace d'appels
level: 2
kind: procedural
minutes: 5
summary: Un message d'erreur dit quoi, où et par quel chemin. Le lire en entier, du bon côté, avant de toucher au code.
seeAlso: [debogage.reproduire]
---
## Les trois parties

```
PHP Fatal error:  Uncaught TypeError: Standings::add(): Argument #2 ($goals) must be of type int, string given,
called in /app/src/Import.php on line 42 and defined in /app/src/Standings.php:18
Stack trace:
#0 /app/src/Import.php(42): Standings->add('Lions', '3')
#1 /app/src/Import.php(17): Import->line(Array)
#2 /app/bin/import.php(9): Import->run('scores.csv')
#3 {main}
```

1. **Le type et le message** : `TypeError`, l'argument n° 2, `int` attendu, `string` reçu.
2. **L'endroit** : où l'erreur a été levée (`Standings.php:18`) et, ici, d'où vient l'appel fautif
   (`Import.php` ligne 42).
3. **La trace** : la pile d'appels au moment de l'erreur, du plus récent (#0) au plus ancien. Chaque ligne dit
   quel fichier, quelle ligne, quelle fonction, avec quels arguments.

## Où regarder

Le bug n'est pas forcément là où l'erreur est levée. On remonte la trace jusqu'à la **première ligne de ton code**
qui a fourni la mauvaise valeur : ici, `Import.php:42`, qui passe `'3'` (une chaîne lue dans un CSV) au lieu de
`3`.

## Les messages les plus fréquents

| Message | Ce qu'il veut dire |
|---|---|
| `Undefined array key "x"` | la clé n'existe pas (avertissement, l'exécution continue avec `null`) |
| `Call to a member function f() on null` | la variable devait contenir un objet, elle vaut `null` |
| `must be of type int, string given` | un type incompatible, refusé par les types stricts |
| `Division by zero` | un diviseur nul, souvent un ensemble vide (moyenne d'aucune valeur) |
| `Allowed memory size of … exhausted` | on charge trop en mémoire (saison 7), ou une récursion sans fin |
| `Maximum call stack size of … reached. Infinite recursion?` | une récursion trop profonde qui passe par une fonction interne (`array_map`, `usort`…) |
| `Maximum execution time of 30 seconds exceeded` | une boucle infinie ou un algorithme trop lent |

Un **avertissement** (`Warning`) n'arrête pas le script : il est souvent la vraie cause d'une erreur plus loin.
