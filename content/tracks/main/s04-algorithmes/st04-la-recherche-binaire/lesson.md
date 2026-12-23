## Pourquoi c'est important

Chercher dans une liste élément par élément coûte O(n). Quand la liste est **triée** et qu'on y cherche souvent,
on peut faire infiniment mieux : environ 20 comparaisons pour un million d'éléments. C'est la recherche binaire, la
technique derrière les index des bases de données.

## Le principe

Pour deviner un nombre entre 1 et 100 en répondant « plus » ou « moins », on propose 50, puis 25 ou 75, et ainsi de
suite : chaque réponse élimine la moitié des possibilités. Sur une liste triée :

```php
$prices = [4, 9, 15, 22, 30, 41, 57, 63];   // triés
$x = 41;
$lo = 0;
$hi = count($prices) - 1;
while ($lo <= $hi) {
    $mid = intdiv($lo + $hi, 2);            // le milieu, arrondi vers le bas
    if ($prices[$mid] === $x) { break; }    // trouvé
    if ($prices[$mid] < $x) {
        $lo = $mid + 1;                     // trop petit : on cherche à droite
    } else {
        $hi = $mid - 1;                     // trop grand : on cherche à gauche
    }
}
```

| tour | lo | hi | mid | `$prices[$mid]` |
|---|---|---|---|---|
| 1 | 0 | 7 | 3 | 22 < 41 |
| 2 | 4 | 7 | 5 | 41 trouvé |

## Chercher une borne

Souvent, on ne cherche pas une valeur exacte mais une **borne** : « le dernier prix ≤ 50 », « le premier rendez-vous
après 14 h ». La recette : garder une variable avec le **meilleur candidat** trouvé jusqu'ici, et continuer de
chercher du côté où un meilleur pourrait exister.

```php
$best = -1;
// … dans la boucle, quand $prices[$mid] <= 50 :
$best = $mid;        // c'est un candidat
$lo = $mid + 1;      // un meilleur (plus à droite) est peut-être possible
```

## Les pièges des bornes

- `while ($lo <= $hi)` avec `mid + 1` et `mid - 1` : chaque tour réduit l'intervalle, la boucle se termine.
- Teste toujours : la liste vide, un seul élément, la valeur cherchée **avant le premier**, **égale** à un
  élément, **après le dernier**.
- Une liste non triée donne un résultat faux **sans erreur**.

## Le coût

Chaque tour divise les candidats par deux : **O(log n)**. Pour 100 000 éléments, 17 tours au plus, contre 100 000
pour une boucle.
