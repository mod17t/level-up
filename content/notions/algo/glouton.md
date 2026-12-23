---
title: Glouton ou dynamique
level: 3
kind: conceptual
minutes: 7
summary: Un algorithme glouton fait à chaque étape le choix qui semble le meilleur sans jamais revenir en arrière ; il est rapide, mais juste seulement si l'on peut prouver que ce choix ne ferme aucune porte.
seeAlso: [algo.sac-a-dos, algo.intervals, algo.sorting]
---
## L'idée

Un algorithme **glouton** construit sa solution étape par étape, en prenant à chaque fois le choix
localement le meilleur, et ne revient jamais dessus. Pas de table, pas de retour en arrière : souvent un tri
puis un parcours, O(n log n).

## Quand il marche

Garder le plus de missions possible parmi des missions qui se chevauchent : trier par **heure de fin** et
prendre chaque mission compatible avec la précédente retenue. C'est optimal.

La preuve suit un schéma classique, **l'argument d'échange** : prenons une solution optimale quelconque. Sa
première mission ne finit jamais avant celle choisie par le glouton, qui finit le plus tôt possible ; on peut l'échanger contre
celle du glouton sans rien perdre, et recommencer avec la suite. La solution du glouton est donc au moins
aussi bonne.

## Quand il échoue

- **Rendu de monnaie** avec des pièces de 1, 4 et 6 : pour 8, le glouton prend 6 + 1 + 1 (trois pièces),
  alors que 4 + 4 en fait deux. Avec les pièces en euros, le glouton est optimal ; avec un système
  quelconque, non.
- **Sac à dos** : le meilleur rapport valeur/poids d'abord ne garantit rien quand les objets ne se coupent
  pas.
- **Missions pondérées** : quand chaque mission a une valeur, finir tôt ne suffit plus.

## Choisir

1. Cherche un **contre-exemple** au glouton sur de petits cas : s'il en existe un, la programmation
   dynamique (ou le backtracking) s'impose.
2. Si tu n'en trouves pas, cherche une **preuve** (l'argument d'échange) avant de faire confiance.
3. En cas de doute, compare le glouton à une solution exhaustive sur des milliers de petits cas aléatoires.

Le glouton est souvent un excellent **premier tri** dans une solution dynamique : trier les missions par heure
de fin, puis appliquer une récurrence sur cet ordre.
