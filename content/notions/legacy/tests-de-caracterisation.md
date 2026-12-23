---
title: Les tests de caractérisation
level: 2
kind: conceptual
minutes: 4
summary: Des tests qui enregistrent ce que fait un code existant, bugs compris, pour le modifier sans le casser.
seeAlso: [tests.premier-test-phpunit, legacy.refactoring]
---
## L'idée

Un code sans tests est dangereux à modifier : on ne sait pas ce qu'on casse. Un **test de caractérisation**
(Michael Feathers, *Working Effectively with Legacy Code*, 2004) enregistre le comportement **actuel**, sans le
juger. Il sert de filet de sécurité pendant les transformations.

## La recette

1. Appeler le code avec une entrée choisie.
2. Écrire une assertion volontairement fausse, lancer le test.
3. Recopier dans l'assertion la valeur réelle donnée par le message d'échec.
4. Nommer le test d'après le comportement observé, surtout s'il est étrange.

## Choisir les entrées

Une entrée de chaque côté de chaque condition du code : le seuil exact, juste au-dessus, juste en dessous, les cas
particuliers (vide, zéro, majuscules, arrondis). Des **mutants** (des copies du code légèrement modifiées) disent si
les tests suffisent : chacun doit faire échouer au moins un test.

## À retenir

- On fige ce que le code **fait**, pas ce qu'il devrait faire.
- Un comportement étrange se documente (nom du test, ticket) ; il se corrige à part.
