## Ce qui sert des saisons précédentes

Le dénombrement de l'étape 4 donne les probabilités d'un univers équiprobable. Les algorithmes probabilistes de
la saison 17 (sélection rapide, filtre de Bloom) et le hachage de la saison 8 se justifient par les calculs de
cette étape, et la saison 31 les prolonge vers les lois continues.

## Univers et événements

L'**univers** Ω est l'ensemble des issues possibles ; un **événement** est une partie de Ω. Si toutes les issues
sont équiprobables :

```text
P(A) = |A| / |Ω|          P(non A) = 1 − P(A)          P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
```

« Au moins un » se calcule presque toujours par complément : 1 − P(aucun).

## Probabilité conditionnelle et indépendance

`P(A | B) = P(A ∩ B) / P(B)` : la probabilité de A **sachant** que B s'est produit, c'est-à-dire en ne gardant
que les issues de B. A et B sont **indépendants** si `P(A ∩ B) = P(A) × P(B)` : savoir B ne change pas la
probabilité de A.

## La formule de Bayes

```text
P(A | B) = P(B | A) × P(A) / P(B)        avec   P(B) = P(B | A) P(A) + P(B | non A) P(non A)
```

Un test de panne qui détecte 99 % des pannes, avec 2 % de fausses alertes sur des robots sains, quand 1 robot sur
500 est en panne : une alerte ne signale une vraie panne qu'environ 9 fois sur 100. Les robots sains sont si
nombreux que leurs 2 % de fausses alertes l'emportent. C'est l'erreur la plus fréquente en lecture de tests, de
monitoring et de détection de fraude.

## Variables aléatoires et espérance

Une **variable aléatoire** X associe un nombre à chaque issue. Son **espérance** est sa moyenne pondérée :
`E[X] = Σ x × P(X = x)`, ou sur un univers équiprobable, la moyenne de X sur toutes les issues.

**La linéarité** : `E[X + Y] = E[X] + E[Y]`, et `E[aX] = a E[X]`, **même quand X et Y sont dépendantes**. Avec
des **indicatrices** (1 si un événement se produit, 0 sinon, d'espérance égale à sa probabilité), on calcule
l'espérance d'un compte sans jamais calculer sa loi :

- n colis reçoivent des identifiants au hasard parmi q valeurs. Le nombre de paires de colis de même identifiant
  est la somme, sur les C(n, 2) paires, de l'indicatrice « cette paire est égale », de probabilité 1/q. Son
  espérance vaut `C(n, 2) / q`.
- Un mélange au hasard de n colis laisse en moyenne **1** colis à sa place, quel que soit n : n indicatrices de
  probabilité 1/n.

## Collisions et temps d'attente

- **Anniversaires** : la probabilité qu'aucune collision n'ait lieu parmi n tirages dans q valeurs est
  `(1 − 1/q)(1 − 2/q)…(1 − (n − 1)/q)`. Elle tombe sous 1/2 vers `n ≈ 1,18 √q` : 23 personnes pour 365 jours,
  environ 77 000 colis pour 2³² identifiants. C'est pourquoi une empreinte de 64 bits ne résiste qu'à environ 2³²
  essais d'un attaquant.
- **Collectionneur de coupons** : pour voir les q valeurs au moins une fois, il faut en moyenne
  `q (1 + 1/2 + … + 1/q)` ≈ q ln q tirages. Après avoir vu i valeurs, la suivante nouvelle arrive en moyenne
  après q / (q − i) tirages ; la linéarité additionne ces attentes.

## Calculer exactement

`fractions.Fraction` calcule sans erreur d'arrondi : `Fraction(1, 3) + Fraction(1, 6) == Fraction(1, 2)`. Pour
vérifier une formule de probabilité, on la compare à une **énumération exhaustive** sur de petits cas, comme on
compare un algorithme rapide à une version naïve.
