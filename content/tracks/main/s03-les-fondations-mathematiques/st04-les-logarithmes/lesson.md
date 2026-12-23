## Un problème pour commencer

Un tournoi à élimination directe réunit 64 équipes : à chaque tour, les équipes jouent deux par deux et seuls les
gagnants continuent. Combien de tours avant de connaître le vainqueur ? Cherche avant de lire la suite. Puis :
combien de tours pour un million d'équipes ?

## Combien de fois diviser par 2

Chaque tour divise le nombre d'équipes par 2 :

```text
64 → 32 → 16 → 8 → 4 → 2 → 1        6 tours
```

Ce nombre de divisions a un nom : le **logarithme en base 2**. On écrit `log₂ 64 = 6`. C'est la réponse à la
question « combien de fois peut-on diviser 64 par 2 avant d'arriver à 1 ? ».

C'est aussi l'opération qui défait la puissance, comme la racine carrée défait le carré :

```text
2⁶ = 64    ⇔    log₂ 64 = 6
```

« 2 puissance combien donne 64 ? » La réponse est le logarithme.

## Le logarithme grandit très lentement

| n | 2 | 16 | 1 024 | un million | un milliard |
|---|---|---|---|---|---|
| log₂ n | 1 | 4 | 10 | ≈ 20 | ≈ 30 |

Pour un million d'équipes, il ne faut qu'une vingtaine de tours : 2²⁰ ≈ un million, d'après l'étape
précédente. Multiplier n par 1 000 n'ajoute qu'environ 10 au logarithme ; **doubler** n ajoute exactement 1.

C'est une idée centrale de l'informatique : un algorithme qui **divise son problème par deux** à chaque étape fait
de l'ordre de log₂ n étapes. La recherche binaire de la saison 4 trouve une valeur parmi un million en une
vingtaine de comparaisons, pour cette raison.

## Quand n n'est pas une puissance de 2

Avec 50 équipes, 2⁵ = 32 < 50 ≤ 64 = 2⁶ : log₂ 50 vaut environ 5,6. Un tour ne peut pas être joué à moitié, donc
il faut **6** tours : on arrondit **vers le haut**. On le note ⌈log₂ 50⌉ = 6.

Pour que les tours suivants tombent juste, le tableau est complété comme s'il y avait 64 places : 64 − 50 = 14
équipes sont **exemptées** du premier tour (elles passent directement). Les 36 autres jouent 18 matchs ; il reste
18 gagnants + 14 exemptées = 32 équipes, une puissance de 2, et tout s'enchaîne : 32, 16, 8, 4, 2.

À l'inverse, certaines questions demandent l'arrondi **vers le bas** : « combien de fois peut-on diviser 50 par 2
en restant au-dessus de 1 ? » donne ⌊log₂ 50⌋ = 5.

## Compter les chiffres

Le logarithme en **base 10**, log₁₀, compte les divisions par 10. Il donne le nombre de chiffres d'un entier :

| n | 7 | 42 | 999 | 1 000 | 123 456 |
|---|---|---|---|---|---|
| ⌊log₁₀ n⌋ | 0 | 1 | 2 | 3 | 5 |
| chiffres | 1 | 2 | 3 | 4 | 6 |

Un entier n ≥ 1 s'écrit avec ⌊log₁₀ n⌋ + 1 chiffres. De la même façon, il s'écrit en **binaire** avec
⌊log₂ n⌋ + 1 chiffres, appelés **bits** : 5 s'écrit `101`, 3 bits, et ⌊log₂ 5⌋ = 2.

## Calculer un logarithme en PHP

PHP fournit `log($x, 2)` et `log10($x)`. Ils renvoient des nombres à virgule **approchés**, et c'est un piège dès
que la réponse doit être entière :

```php
$n = 10 ** 15 - 1;                // 999 999 999 999 999 : 15 chiffres
var_dump(floor(log10($n)) + 1);   // float(16) : un chiffre de trop
```

Le vrai logarithme vaut 14,99999…, mais le nombre à virgule arrondit à 15. Près d'une puissance exacte, l'erreur minuscule fait basculer l'arrondi d'une unité. Pour un logarithme
**entier**, le plus sûr est de répéter l'opération avec des entiers : diviser par 2 (ou par 10) dans une boucle
en comptant les tours, ou multiplier une puissance jusqu'à dépasser n. La boucle fait log n tours : une vingtaine
pour un million, une soixantaine pour les plus grands entiers PHP.

## Une règle à connaître

`log(a × b) = log a + log b` : le logarithme transforme les multiplications en additions. C'est pour cela que
doubler n ajoute 1 à log₂ n, et que multiplier n par 1 024 = 2¹⁰ ajoute 10.
