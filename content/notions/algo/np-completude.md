---
title: Les problèmes NP-complets
level: 3
kind: conceptual
minutes: 12
summary: Ce que P, NP et une réduction veulent dire, reconnaître un problème que personne ne sait résoudre vite, et quoi faire quand même (exact sur petites tailles, cas particulier, approximation garantie).
seeAlso: [algo.complexite, algo.backtracking, algo.bits, algo.glouton]
---
## P et NP

On parle de **problèmes de décision** : la réponse est oui ou non (« existe-t-il une tournée de longueur au plus
B ? »).

- **P** : les problèmes qu'un algorithme résout en temps **polynomial** (O(n), O(n²), O(n³)…).
- **NP** : les problèmes dont une réponse « oui » se **vérifie** en temps polynomial à l'aide d'un **certificat**
  (la tournée elle-même : on vérifie qu'elle passe une fois par chaque arrêt et qu'elle tient dans le budget).
- Tout problème de P est dans NP. Savoir si **P = NP** est une question ouverte ; presque tout le monde pense que
  non. NP ne veut **pas** dire « non polynomial » mais « polynomial non déterministe ».

## Réduire un problème à un autre

Une **réduction** de A vers B transforme, en temps polynomial, toute instance de A en une instance de B qui a la
même réponse. Un algorithme rapide pour B donnerait alors un algorithme rapide pour A : **B est au moins aussi
difficile que A**.

Le piège est le sens : pour montrer que ton problème B est difficile, on réduit un problème **connu difficile
vers B**, pas l'inverse.

Exemple : dans un graphe, S est un ensemble indépendant (aucune arête entre deux sommets de S) **si et seulement
si** les autres sommets forment une couverture (chaque arête a une extrémité dedans). Un indépendant de taille au
moins k existe donc si et seulement si une couverture de taille au plus n − k existe.

## NP-difficile, NP-complet

- **NP-difficile** : tout problème de NP se réduit à lui.
- **NP-complet** : NP-difficile **et** dans NP.
- Le théorème de Cook-Levin montre que SAT (satisfaire une formule booléenne) est NP-complet. Des chaînes de
  réductions donnent ensuite : 3-SAT, clique, ensemble indépendant, couverture par sommets, cycle hamiltonien,
  voyageur de commerce, coloration en 3 couleurs, somme de sous-ensemble, sac à dos, rangement en boîtes.

Des voisins proches restent faciles : 2-SAT, la coloration en 2 couleurs (un parcours en largeur), le plus
**court** chemin (le plus **long** chemin simple est difficile), le couplage, l'arbre couvrant minimal, le cycle
eulérien (passer par chaque **arête** ; par chaque **sommet**, c'est le cycle hamiltonien, difficile).

## Le cas du sac à dos

La table de la saison 16 coûte O(n × W). Ce n'est pas polynomial en la **taille** de l'entrée : W s'écrit avec
log₂ W chiffres binaires, et doubler ce nombre de chiffres élève W au carré. On dit **pseudo-polynomial** :
rapide quand les poids sont petits, sans contredire la difficulté du problème.

## Que faire quand même

1. **Petites tailles** : un exact exponentiel, mais malin. Élaguer (backtracking), indexer par masques
   (2ⁿ × n² au lieu de n!), ou **borner la recherche par la taille de la réponse** : pour une couverture de
   taille k, une arête non couverte impose de prendre l'une de ses deux extrémités, d'où 2ᵏ branches au plus.
2. **Structure particulière** : arbre, graphe biparti, petites valeurs.
3. **Approximation garantie** : une réponse prouvée à un facteur près de l'optimum. Pour la couverture, prendre
   les **deux** extrémités de chaque arête encore non couverte donne au plus 2 × l'optimum.
4. **Heuristique** sans garantie (glouton, recherche locale) : la mesurer contre l'exact sur de petites tailles.

## Pour aller plus loin

La saison 24 prouve ces résultats : machines de Turing, indécidabilité, Cook-Levin et réductions.
