## Pourquoi c'est important

Le PHP d'aujourd'hui (8.3) ressemble peu à celui de 2010. Les types stricts, `match` et les enums rendent le code
plus sûr : beaucoup d'erreurs sont détectées dès l'exécution du premier test au lieu de se cacher en production.

## Les types stricts

```php
<?php
declare(strict_types=1);

function average(int $total, int $count): float
{
    return $total / $count;
}

average(10, '2'); // TypeError : '2' est une chaîne, pas un entier
```

Sans `declare(strict_types=1)`, PHP aurait converti `'2'` en `2` en silence. Avec, il refuse : c'est ce qu'on
veut.

## `match`

```php
$label = match ($status) {
    'open'   => 'Ouvert',
    'closed', 'archived' => 'Fermé',   // plusieurs valeurs pour une branche
    default  => 'Inconnu',
};
```

- `match` compare avec `===` (valeur **et** type) : `'1'` ne correspond pas à `1`.
- Les branches sont testées **dans l'ordre** ; la première qui correspond gagne, sans « fall-through ».
- Sans branche `default`, une valeur imprévue lève `UnhandledMatchError`.
- `match (true)` permet d'écrire des conditions : `$x > 10 => …`. La première condition vraie gagne.

## Les enums

```php
enum Weather: string
{
    case Sunny = 'S';
    case Rainy = 'R';
}

$w = Weather::from('R');      // Weather::Rainy (ValueError si inconnu)
$w === Weather::Rainy;        // true : chaque cas est un objet unique
$w->value;                    // 'R'
```

Un cas d'enum peut servir de valeur dans un `match` : `Weather::Sunny => …`.

## Les tableaux et leurs pièges

- `array_filter($a)` sans fonction retire les valeurs « fausses » : `0`, `''`, `null`, `false`, `[]`, `'0'`.
- Les fonctions de filtrage **conservent les clés** d'origine ; `array_values` renumérote à partir de 0.
- `print_r` affiche les clés entre crochets : c'est le meilleur moyen de voir ce qui reste vraiment.
