## Pourquoi c'est important

Un code juste peut être inutilisable. Avec 100 éléments, presque tout est rapide ; avec 200 000, une double boucle
fait 40 milliards de comparaisons. Estimer le coût **avant** d'exécuter, c'est éviter de découvrir le problème en
production.

## Compter les tours

On ne mesure pas des secondes, on compte comment le travail **grandit** quand les données grossissent (n
éléments) :

| Notation | Nom | Exemple | n = 200 000 |
|---|---|---|---|
| O(1) | constant | lire `$a['clé']` | 1 |
| O(log n) | logarithmique | recherche binaire | ≈ 18 |
| O(n) | linéaire | une boucle sur la liste | 200 000 |
| O(n log n) | quasi linéaire | trier | ≈ 3,5 millions |
| O(n²) | quadratique | deux boucles imbriquées | 40 milliards |

Tu as tout vu à la saison 3 : log₂ n, c'est le nombre de fois qu'on peut diviser n par 2 avant d'arriver à 1
(2¹⁸ ≈ 262 000, donc log₂ 200 000 ≈ 18) ; n² grandit bien plus vite que n log n, qui grandit à peine plus vite que
n ; deux boucles imbriquées complètes font n × n = n² tours, et quand la boucle intérieure s'arrête à l'indice de
l'extérieure, 1 + 2 + … + n = n(n + 1)/2, soit environ n²/2 : la même croissance. La notation O ne fait que nommer
ces croissances en oubliant les constantes.

Méthode : pour chaque boucle, combien de tours ? Et que coûte **chaque tour** ? On multiplie pour des boucles
imbriquées, on additionne pour des boucles qui se suivent, et on garde le terme qui domine.

## Les boucles cachées

Certaines fonctions PHP parcourent tout le tableau sans le dire :

- `in_array($x, $liste)`, `array_search`, `array_unique` : O(n) chacune ;
- `count($liste)` : O(1) (PHP connaît la taille) ;
- `isset($tableau['clé'])` : O(1) en moyenne.

```php
foreach ($orders as $o) {                 // n tours
    if (in_array($o, $seen, true)) { … }  // O(n) à chaque tour : O(n²) au total
    $seen[] = $o;
}
```

## Le remède : un tableau associatif

Un tableau associatif est une **table de hachage** : on retrouve une clé sans parcourir les autres.

```php
$seen = [];
foreach ($orders as $o) {
    if (isset($seen[$o])) { … }           // O(1)
    $seen[$o] = true;                     // la valeur importe peu, c'est la clé qui compte
}
```

Le même problème passe de O(n²) à O(n). C'est le changement le plus rentable de l'algorithmique quotidienne.
