## Une multiplication répétée

Une puissance abrège une multiplication répétée : `2⁵ = 2 × 2 × 2 × 2 × 2 = 32`. Le nombre en bas (2) est la
**base**, le petit nombre en haut (5) l'**exposant** : il dit combien de fois la base apparaît. En PHP, on écrit
`2 ** 5` ou `pow(2, 5)`.

Deux conventions : `a¹ = a`, et `a⁰ = 1` (multiplier par « rien » laisse 1, l'élément neutre de la
multiplication).

Attention aux priorités : la puissance passe **avant** le signe moins. `−3²` vaut −9, alors que `(−3)²` vaut 9.
PHP applique la même règle : `-3 ** 2` vaut -9.

## Les règles de calcul

Elles se retrouvent toutes en écrivant les multiplications en entier :

| Règle | Pourquoi | Exemple |
|---|---|---|
| aᵐ × aⁿ = aᵐ⁺ⁿ | m facteurs, puis n autres | 2³ × 2⁴ = 2⁷ |
| aᵐ / aⁿ = aᵐ⁻ⁿ | n facteurs se simplifient | 10⁵ / 10² = 10³ |
| (aᵐ)ⁿ = aᵐˣⁿ | n groupes de m facteurs | (2³)² = 2⁶ |
| (a × b)ⁿ = aⁿ × bⁿ | on regroupe autrement | 6² = 2² × 3² |

Et un piège : il n'y a **aucune** règle pour l'addition. `2³ + 2³` vaut 16 = 2⁴, pas 2⁶.

## Les puissances de 2, pour estimer de tête

`2¹⁰ = 1 024`, c'est à peu près **mille**. De là :

| Puissance | Valeur | Ordre de grandeur |
|---|---|---|
| 2¹⁰ | 1 024 | mille |
| 2²⁰ | 1 048 576 | un million |
| 2³⁰ | 1 073 741 824 | un milliard |
| 2⁴⁰ | ≈ 1,1 × 10¹² | mille milliards |

Pour estimer 2³⁴ : 2³⁴ = 2⁴ × 2³⁰ ≈ 16 milliards. Ces repères reviennent à chaque saison d'algorithmique.

## Le doublement

Une quantité qui double à chaque étape vaut `départ × 2ⁿ` après n étapes. Un tournoi en ligne qui démarre avec 3
inscrits et double chaque jour en compte 3 × 2¹⁰ ≈ 3 000 après 10 jours, et 3 millions après 20 jours. Pour
savoir **quand** on dépasse un objectif, on peut doubler dans une boucle et compter les tours : il y en a peu,
même pour des objectifs énormes, puisque chaque tour double la quantité.

## La racine carrée

La **racine carrée** de x, notée √x, est le nombre positif dont le carré vaut x. √49 = 7, car 7² = 49. Elle
défait le carré, comme la soustraction défait l'addition.

- Les **carrés parfaits** (1, 4, 9, 16, 25, 36…) ont une racine entière.
- Les autres ont une racine à virgule : √50 ≈ 7,07, comprise entre 7 et 8 car 7² = 49 < 50 < 64 = 8².

En PHP, `sqrt(50)` renvoie un nombre à virgule. Pour un résultat **entier** sûr (« le plus petit entier dont le
carré dépasse x »), on part de `sqrt`, puis on **corrige avec des entiers** : un nombre à virgule n'a qu'environ
16 chiffres exacts, et sur un entier de 18 chiffres, `sqrt` peut se tromper d'une unité. Une vérification du
type « le carré de mon candidat est-il assez grand ? Celui du précédent ne l'est-il pas ? » se fait en entiers,
sans erreur.

## La notation scientifique

`3 500 000 = 3,5 × 10⁶` : un nombre entre 1 et 10, multiplié par une puissance de 10. C'est la notation des très
grands et très petits nombres. PHP l'utilise pour afficher les très grands nombres à virgule, avec un `E` :
`echo 2 ** 64;` affiche `1.844674407371E+19` (`var_dump` montre plus de chiffres : `float(1.8446744073709552E+19)`),
soit environ 1,8 × 10¹⁹.

## Jusqu'où vont les entiers en PHP

Un entier PHP tient sur 64 bits. Le plus grand est `PHP_INT_MAX`, qui vaut `2⁶³ − 1`, environ 9,2 × 10¹⁸.
Au-delà, PHP ne plante pas : il passe **silencieusement** à un nombre à virgule, qui n'a plus que 16 chiffres
exacts environ.

```php
var_dump(2 ** 62);         // int(4611686018427387904)
var_dump(2 ** 64);         // float(1.8446744073709552E+19)
```

Un calcul qui dépasse cette limite devient donc approché sans prévenir : il faut savoir estimer l'ordre de
grandeur d'un résultat **avant** de le calculer.
