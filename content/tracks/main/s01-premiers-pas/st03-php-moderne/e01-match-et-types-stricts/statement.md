## Exemple commenté : `match (true)`

`match` évalue ses branches **dans l'ordre** et renvoie la valeur de la première qui correspond. Avec
`match (true)`, chaque branche est une condition : la première condition vraie gagne.

```php
$label = match (true) {
    $points >= 9 => 'en tête',      // testée en premier
    $points >= 3 => 'dans la course',
    default      => 'en difficulté',
};
```

Avec 10 points, `$points >= 9` est vrai : « en tête », même si `$points >= 3` serait vrai aussi.

Lis le code ci-contre, sans l'exécuter, et écris exactement ce qu'il affiche (une valeur par ligne).
