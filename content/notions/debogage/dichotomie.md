---
title: Isoler par dichotomie
level: 2
kind: procedural
minutes: 5
summary: Couper l'espace de recherche en deux à chaque étape — les commits, les lignes d'entrée, le code — pour trouver la cause en O(log n) essais.
seeAlso: [algo.binary-search, debogage.reproduire]
---
## Le principe

La recherche binaire de la saison 4, appliquée à un bug. Tant qu'on sait dire « ça marche » ou « ça casse », on
peut couper en deux à chaque essai : 1 000 commits, 10 essais ; un million de lignes, 20 essais.

## Sur l'historique : `git bisect`

```bash
git bisect start
git bisect bad                 # la version actuelle est cassée
git bisect good v2.3.0         # cette version-là marchait
# Git sélectionne un commit au milieu : on teste, puis on répond
git bisect good                # ou : git bisect bad
# … jusqu'à : « abc123 is the first bad commit »
git bisect reset               # revenir où l'on était
```

Avec un test automatique, Git fait tout seul : `git bisect run vendor/bin/phpunit --filter StandingsTest`.

## Sur les données

Un import de 50 000 lignes plante. On essaie avec la première moitié : si ça plante, le coupable est dedans, sinon
dans la seconde. En une quinzaine d'essais, on tient la ligne.

## Sur le code

Commenter (ou court-circuiter) la moitié d'un traitement, vérifier un résultat intermédiaire à mi-chemin : la même
idée, appliquée au programme lui-même.

## La condition

La dichotomie suppose un critère **monotone** : une fois que ça casse, ça reste cassé (pour les commits suivants,
pour des préfixes plus longs). Un bug intermittent la fausse : il faut d'abord le rendre reproductible.
