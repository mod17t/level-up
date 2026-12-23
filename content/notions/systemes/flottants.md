---
title: Les flottants
level: 4
kind: conceptual
minutes: 9
summary: "Un signe, un exposant, une fraction : un flottant garde un nombre fixe de chiffres, quelle que soit la taille du nombre. Chaque opération arrondit au plus proche ; on compare avec une tolérance et on évite de soustraire des nombres voisins."
seeAlso: [systemes.entiers-machine, maths.nombres, maths.puissances, systemes.langage-c]
---
## Les trois champs

| Format | Signe | Exposant (biais) | Fraction | Chiffres décimaux |
|---|---|---|---|---|
| `float`, 32 bits | 1 | 8 (127) | 23 | environ 7 |
| `double`, 64 bits | 1 | 11 (1023) | 52 | environ 16 |

Un nombre **normal** vaut ± 1,fraction × 2^(exposant rangé − biais). Exemple en `float`, pour −0,375 : 3/8 s'écrit
`0,011`, soit `1,1` × 2⁻². Le signe est 1, l'exposant rangé −2 + 127 = 125, soit `01111101`, et la fraction `1000…`. En
hexadécimal : `0xBEC00000`.

Exposant tout à 0 : zéro, ou sous-normal (0,fraction, avec l'exposant du plus petit normal). Exposant tout à 1 : infini si
la fraction est nulle, NaN sinon.

## Les écarts

Entre deux puissances de 2, il y a toujours 2²³ `float`. L'écart double donc à chaque puissance de 2 :

| Près de | Écart entre deux `float` |
|---|---|
| 1 | 0,00000012 |
| 1 000 000 | 0,0625 |
| 16 777 216 (2²⁴) | 2 |
| 1 000 000 000 | 64 |

Au-delà de 2²⁴, un `float` ne sait plus représenter tous les entiers. Pour un `double`, la limite est 2⁵³, environ 9 ×
10¹⁵.

## Ce qui arrondit

Chaque opération rend le flottant le plus proche du résultat exact ; à égale distance, celui dont le dernier bit est 0.
Conséquences :

- 0,1 n'a pas d'écriture binaire finie : `0.1 + 0.2` donne `0.30000000000000004` ;
- un petit nombre ajouté à un très grand est **absorbé** ;
- l'addition n'est pas associative : l'ordre change le dernier chiffre, parfois tout le résultat.

## Comparer

- **Tolérance absolue** : l'écart ne dépasse pas une valeur fixée, par exemple la précision du capteur. Utile près de
  zéro.
- **Tolérance relative** : l'écart ne dépasse pas une part de la taille des nombres. Utile quand cette taille varie
  beaucoup.

| Expression | Résultat |
|---|---|
| `1.0 / 0.0` | infini |
| infini − infini, `0.0 / 0.0` | NaN |
| NaN `==` NaN, NaN `<` 1 | faux |
| NaN `!=` NaN | vrai |

Une mesure absente codée par NaN rend fausse toute condition, sauf `!=` : teste ce qui doit être vrai, pas ce qui doit
être faux.

## Garder les chiffres

- **Annulation** : soustraire deux nombres voisins efface les chiffres justes et garde l'erreur. On transforme la formule
  pour soustraire plus tôt, quand les nombres sont encore exacts.
- **Longue somme** : accumuler dans un type plus précis, ou garder ce que chaque addition a perdu et le rendre à la
  suivante (Kahan).
- **Argent et compteurs** : des entiers, pas des flottants.
