## Ce qui sert des saisons précédentes

Aux saisons 1 et 2, tu as écrit des boucles, des conditions et des requêtes qui comptent et additionnent. Cette
saison reprend les mathématiques qui se cachent derrière, depuis le début et sans rien supposer. Chaque étape suit
le même ordre : des nombres concrets d'abord, la règle ensuite, puis le code PHP. Les saisons suivantes
s'appuient toutes sur elle : la saison 4 pour estimer le coût d'un algorithme, la saison 14 pour les
démonstrations.

## L'ordre des opérations

`2 + 3 × 4` vaut 14, pas 20. On calcule dans cet ordre :

1. ce qui est entre **parenthèses** ;
2. les **puissances** ;
3. les **multiplications et divisions**, de gauche à droite ;
4. les **additions et soustractions**, de gauche à droite.

« De gauche à droite » compte : `20 − 5 − 3` vaut 12, pas 18 ; `24 / 4 / 2` vaut 3, pas 12. PHP applique
exactement ces règles. Quand une formule mélange plusieurs opérations, les parenthèses rendent ton intention
évidente pour la personne qui relira : `($score1 + $score2) / 2`.

## Les nombres négatifs

- Retirer un négatif revient à ajouter : `5 − (−3) = 8`.
- Multiplier ou diviser : signes identiques, résultat positif ; signes différents, résultat négatif.
- La **valeur absolue** retire le signe : |−7| = 7. L'écart entre deux scores, dans un sens ou dans l'autre,
  est `abs($a - $b)`.

## Diviser avec un reste

Ranger 23 équipes en groupes de 5 donne 4 groupes complets et 3 équipes qui restent. C'est la **division
euclidienne** :

```text
23 = 5 × 4 + 3      dividende = diviseur × quotient + reste, avec 0 ≤ reste < diviseur
```

En PHP, `intdiv(23, 5)` donne le quotient 4 et `23 % 5` (« 23 modulo 5 ») donne le reste 3. Le reste a trois
usages que tu retrouveras partout :

- **tester la divisibilité** : `$n % 2 === 0` vaut vrai pour un nombre pair ;
- **compter ce qui dépasse** : les 3 équipes qui ne forment pas un groupe complet ;
- **faire tourner** : `$i % 7` repasse par 0 tous les 7 tours, comme les jours de la semaine. Les restes vont de
  0 à 6 ; si l'on veut des numéros de 1 à 7, on décale **avant** de prendre le reste, puis on rajoute 1.

Un détail de PHP : avec un dividende négatif, le reste garde son signe (`-7 % 3` vaut `-1`).

## Arrondir, une décision

- `round(2.5)` vaut 3 : au plus proche. `round(3.14159, 2)` vaut 3.14.
- `floor(2.9)` vaut 2 : vers le bas. « Combien de groupes **complets** ? »
- `ceil(2.1)` vaut 3 : vers le haut. « Combien de minibus pour **tout le monde** ? »

20 joueurs, des minibus de 8 places : 20 / 8 = 2,5. Arrondir au plus proche donnerait 3 ici par chance, mais
avec 17 joueurs (2,125) on laisserait une personne sur le trottoir. La bonne question est : « faut-il que
**tout le monde** ait une place ? » Si oui, vers le haut.

Entre deux entiers positifs a et b, l'arrondi vers le haut de a / b se calcule sans nombre à virgule :
`intdiv(a + b − 1, b)`. Essaie avec a = 16 puis 17, et b = 8.

## Les nombres à virgule sont approchés

```php
var_dump(0.1 + 0.2 == 0.3); // bool(false)
echo 0.1 + 0.2;             // 0.3 (l'affichage arrondit, le calcul non)
```

L'ordinateur range les nombres en binaire, où 0,1 ne tombe pas juste, comme 1/3 ne tombe pas juste en décimal
(0,333…). Deux règles en découlent :

- **l'argent se compte en centimes entiers** : 1 999 centimes, pas 19,99 € ;
- on ne compare jamais deux nombres à virgule avec `==`.
