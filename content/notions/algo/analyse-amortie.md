---
title: L'analyse amortie
level: 3
kind: conceptual
minutes: 8
summary: Une opération peut coûter cher de temps en temps et rester bon marché en moyenne sur toute une suite d'opérations ; l'analyse amortie borne le coût total, sans aucun hasard.
seeAlso: [algo.complexite, algo.pile, algo.file]
---
## Une opération chère de temps en temps

`liste.append(x)` est presque toujours immédiat. Mais la liste vit dans un bloc de mémoire de taille fixe :
quand il est plein, Python réserve un bloc plus grand et **recopie** tous les éléments. Cet `append`-là coûte
O(n). Faut-il en conclure que `n` ajouts coûtent O(n²) ?

Non. Si la capacité **double** à chaque agrandissement, les recopies coûtent au total
1 + 2 + 4 + … + n/2 < n. Avec les `n` écritures, `n` ajouts coûtent moins de 2n : **O(1) amorti** par ajout.

## Amorti n'est pas « en moyenne »

- Le coût **moyen** suppose une distribution des entrées : une table de hachage est O(1) *en moyenne*, et un
  adversaire peut la rendre lente.
- Le coût **amorti** est une garantie sur **toute** suite de `m` opérations : le total est au plus m × coût
  amorti, quelles que soient les entrées. Une opération isolée peut rester chère.

Conséquence : l'amorti ne convient pas quand chaque opération a une limite de temps stricte (une réponse à
un robot en mouvement), mais il suffit dès qu'on ne regarde que le temps total.

## Trois façons de compter

1. **L'agrégat** : on borne directement le total. Exemple : une pile monotone. Chaque élément est empilé une
   fois et dépilé au plus une fois, donc la boucle `while` intérieure fait au plus `n` tours **au total**,
   même si un seul tour de la boucle extérieure peut dépiler beaucoup.
2. **Le comptable** : chaque opération bon marché paie un peu plus que son coût et dépose le reste en
   « crédit » sur les éléments ; l'opération chère dépense ce crédit. Dans la file à deux piles, chaque
   `enfiler` paie d'avance son futur transfert d'une pile à l'autre.
3. **Le potentiel** : une fonction Φ de l'état (par exemple le nombre d'éléments en attente de transfert)
   mesure le crédit accumulé ; coût amorti = coût réel + ΔΦ. Si Φ part de 0 et ne devient jamais négative, la somme des
   coûts amortis borne la somme des coûts réels.

## Les pièges

- Agrandir de **+k** cases au lieu de ×2 : les recopies coûtent k + 2k + 3k + … = O(n²/k). L'amorti exige une
  croissance **géométrique**.
- Rétrécir dès que la moitié est vide : une suite qui alterne ajout et retrait au bord recopie à chaque fois.
  On rétrécit plutôt quand il ne reste qu'un quart d'éléments.
- Une boucle imbriquée n'est pas forcément O(n²) : compte combien de fois **au total** le corps intérieur
  peut s'exécuter.
