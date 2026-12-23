---
title: Prouver qu'un algorithme est juste
level: 2
kind: conceptual
minutes: 6
summary: Un invariant vrai à chaque tour, une quantité qui diminue jusqu'à l'arrêt, et la conclusion qu'on en tire à la sortie de la boucle.
seeAlso: [algo.binary-search, algo.two-pointers, algo.complexite]
---
## Pourquoi prouver

Les tests montrent qu'un programme marche sur **les cas essayés**. Une preuve montre qu'il marche sur **tous**
les cas. Pas besoin de formules : trois phrases suffisent pour une boucle, et elles se vérifient en relisant le
code.

## Les trois questions d'une boucle

1. **L'invariant** : une phrase vraie avant le premier tour, et que chaque tour garde vraie. Par exemple, dans une
   recherche de borne : « la réponse est dans `[lo, hi]`, ou c'est `$best` ».
2. **La terminaison** : une quantité entière positive qui diminue à chaque tour. Ici, `hi - lo + 1`, le nombre de
   candidats. Si un tour peut la laisser inchangée, la boucle peut tourner sans fin.
3. **La sortie** : quand la boucle s'arrête, invariant + condition d'arrêt donnent le résultat. Ici, `lo > hi` :
   plus aucun candidat, donc la réponse est `$best`.

## Chercher la réponse elle-même

Si une question « oui ou non » est **monotone** (fausse, fausse, … puis vraie, vraie, …), on cherche le premier
« oui » par recherche binaire, même sans liste triée sous les yeux : « avec une capacité `c`, tout tient-il ? »
est monotone en `c`. Le coût : O(log(plage des réponses)) vérifications.

## Les pièges

- Un invariant flou (« ça avance ») ne prouve rien : il doit permettre de conclure à la sortie.
- `hi = mid` avec `while ($lo <= $hi)` : quand `lo == hi`, l'intervalle ne rétrécit plus.
- Une vérification monotone mal écrite (non monotone) donne une recherche binaire fausse, sans erreur.
