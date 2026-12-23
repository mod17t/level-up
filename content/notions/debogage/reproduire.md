---
title: Reproduire un bug
level: 2
kind: procedural
minutes: 5
summary: Transformer un rapport de bug en un test qui échoue, avec les plus petites données possibles, avant de corriger quoi que ce soit.
seeAlso: [debogage.correctif-et-test, conception.injection]
---
## Pourquoi d'abord reproduire

Corriger sans reproduire, c'est deviner. Un bug reproduit par un **test qui échoue** donne trois choses : la preuve
que tu as compris, un moyen sûr de savoir quand c'est corrigé, et une protection pour toujours.

## Du rapport au test

1. **Les faits** : qu'est-ce qui était attendu, qu'est-ce qui s'est passé, avec quelles données, quand.
2. **Réduire** : enlever tout ce qui n'est pas nécessaire au bug. Trois équipes au lieu de vingt, un match au lieu
   d'une saison. Un exemple minimal se comprend d'un coup d'œil.
3. **Écrire le test** avec ces données, et le regarder **échouer pour la bonne raison** : le message d'échec doit
   décrire le symptôme du rapport.

## Les bugs qui refusent de se reproduire

Souvent, le résultat dépend de quelque chose que le test ne contrôle pas :

- **l'heure** (un bug qui n'arrive que le samedi, ou au changement d'heure) : on injecte une horloge ;
- **l'aléatoire** : on injecte le générateur, ou on fixe sa graine ;
- **l'ordre** (de lignes en base sans `ORDER BY`, de clés de tableau) : on le rend explicite ;
- **l'environnement** (fuseau horaire, version de PHP, configuration) : on le note dans le rapport.

Rendre un bug reproductible, c'est souvent rendre le code **testable** : l'injection de dépendances de la saison 6.
