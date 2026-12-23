---
title: Refactorer à petits pas
level: 2
kind: procedural
minutes: 4
summary: Changer la structure du code sans changer son comportement, un petit pas à la fois, tests à l'appui.
seeAlso: [legacy.tests-de-caracterisation]
---
## Définition

Un **refactoring** modifie la structure du code **sans changer son comportement** (Martin Fowler, *Refactoring*,
2ᵉ édition, 2018). Corriger un bug n'est pas un refactoring : c'est un autre changement, dans un autre commit.

## Les gestes les plus utiles

| Geste | Quand | Résultat |
|---|---|---|
| Extraire une méthode | un bloc précédé d'un commentaire qui dit ce qu'il fait | le nom de la méthode remplace le commentaire |
| Renommer | un nom qui ment ou qui ne dit rien (`$d`, `$tmp`) | le code se lit sans deviner |
| Clauses de garde | des `if` imbriqués sur plusieurs niveaux | on sort tôt des cas particuliers |
| Introduire une variable | une expression longue et répétée | une étape nommée |

## La discipline

1. Des tests d'abord (de caractérisation s'il le faut).
2. Un petit pas.
3. Relancer les tests. S'ils échouent, annuler le pas plutôt que chercher longtemps.
4. Commiter souvent.
