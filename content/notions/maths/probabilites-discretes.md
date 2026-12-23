---
title: Les probabilités discrètes
level: 3
kind: conceptual
minutes: 15
summary: Univers et événements, probabilité uniforme, conditionnelle, indépendance, formule de Bayes, variables aléatoires, espérance et sa linéarité avec les indicatrices, paradoxe des anniversaires, collectionneur de coupons.
seeAlso: [maths.denombrement, algo.probabilistes, algo.hashing]
---
## Univers, événements

L'**univers** Ω est l'ensemble des issues ; un **événement** en est une partie. Si les issues sont
équiprobables, `P(A) = |A| / |Ω|` : compter, c'est l'étape 4. `P(non A) = 1 − P(A)` : souvent plus simple
(« au moins un » est le contraire de « aucun »).

## Probabilité conditionnelle, indépendance

`P(A | B) = P(A ∩ B) / P(B)` : la probabilité de A sachant que B s'est produit. A et B sont **indépendants** si
`P(A ∩ B) = P(A) P(B)`.

**Bayes** : `P(A | B) = P(B | A) P(A) / P(B)`. Un test de panne fiable à 99 % sur un défaut qui touche 1 robot
sur 1 000 : un test positif ne signale un vrai défaut qu'environ 9 fois sur 100, car les faux positifs des 999
robots sains sont bien plus nombreux.

## Variables aléatoires et espérance

Une variable aléatoire X associe un nombre à chaque issue. Son **espérance** `E[X] = Σ x P(X = x)` est sa
moyenne pondérée.

La **linéarité** : `E[X + Y] = E[X] + E[Y]`, **même si X et Y sont dépendantes**. Avec des **indicatrices**
(1 si un événement se produit, 0 sinon, d'espérance égale à sa probabilité), on calcule des espérances sans
connaître la loi :

- nombre moyen de paires de robots sur le même quai, n robots et q quais : `C(n, 2) / q` ;
- nombre moyen de points fixes d'un mélange de n éléments : 1, quel que soit n.

## Deux résultats à connaître

- **Anniversaires** : avec q valeurs possibles, une collision devient probable vers √q tirages (23 personnes pour
  365 jours). C'est pourquoi une empreinte de 64 bits ne protège que contre environ 2³² essais.
- **Collectionneur de coupons** : pour voir les q valeurs au moins une fois, il faut en moyenne
  `q (1 + 1/2 + … + 1/q)` ≈ q ln q tirages.

## Calculer exactement

`fractions.Fraction` calcule sans arrondi : `Fraction(1, 3) + Fraction(1, 6) == Fraction(1, 2)`. Pour vérifier
une formule, comparer à une énumération exhaustive sur de petits cas.
