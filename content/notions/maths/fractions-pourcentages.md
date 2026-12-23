---
title: Fractions, proportions et pourcentages
level: 1
kind: procedural
minutes: 14
summary: Simplifier une fraction, la règle de trois, calculer un pourcentage, appliquer des hausses et des remises successives, calculer une moyenne pondérée.
seeAlso: [maths.nombres, maths.equations]
---
## Une fraction est une division

`3/4` signifie « 3 divisé par 4 », soit 0,75. Deux fractions sont égales quand elles représentent la même
quantité : `6/8 = 3/4`. **Simplifier**, c'est diviser le haut et le bas par leur plus grand diviseur commun
(PGCD) : 6 et 8 sont tous deux divisibles par 2, donc `6/8 = 3/4`.

Le PGCD se trouve sans essayer tous les diviseurs : PGCD(a, b) = PGCD(b, a mod b), jusqu'à un reste nul. Par
exemple PGCD(48, 18) = PGCD(18, 12) = PGCD(12, 6) = PGCD(6, 0) = 6.

## La proportionnalité et la règle de trois

Si 4 billets coûtent 30 €, combien en coûtent 10 ? On revient à l'unité : 1 billet coûte 30 / 4 = 7,50 €, donc
10 billets coûtent 75 €. En une ligne : `30 × 10 / 4`. Multiplier **avant** de diviser évite d'arrondir trop tôt.

## Les pourcentages

« p % » veut dire « p pour cent », c'est-à-dire la fraction p/100.

- p % de x : `x × p / 100`. 15 % de 80 € = 12 €.
- Une **hausse** de p % multiplie par `(1 + p/100)` : +10 % revient à multiplier par 1,10.
- Une **baisse** de p % multiplie par `(1 − p/100)` : −25 % revient à multiplier par 0,75.
- Quelle part représente a dans b ? `a / b × 100`. 18 victoires sur 24 matchs : 75 %.

## Les pourcentages successifs se multiplient

Une remise de 20 % puis une seconde remise de 10 % ne font **pas** 30 % : on multiplie par 0,80 puis par 0,90,
soit par 0,72, une remise totale de 28 %. De même, +20 % puis −20 % ne ramènent pas au départ :
`1,20 × 0,80 = 0,96`, une baisse de 4 %.

## La moyenne et la moyenne pondérée

La **moyenne** de n valeurs est leur somme divisée par n. Quand les valeurs n'ont pas le même poids, chaque
valeur est multipliée par son poids, et on divise par la **somme des poids** : un match de poule (poids 1) noté
12 et une finale (poids 3) notée 16 donnent `(12 × 1 + 16 × 3) / 4 = 15`.

## Les arrondis en dernier

Avec de l'argent, on calcule en centimes, on garde les intermédiaires exacts le plus longtemps possible, et on
arrondit **une seule fois**, à la fin. Quand on partage une somme, les centimes perdus par les arrondis doivent
être attribués à quelqu'un, sinon le total ne tombe plus juste.
