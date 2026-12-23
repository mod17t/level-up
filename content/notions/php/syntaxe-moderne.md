---
title: PHP 8.3 moderne
level: 1
kind: procedural
minutes: 5
summary: Types stricts, match, enums, propriétés readonly et fonctions fléchées, ce que tu liras partout.
seeAlso: [php.arrays]
---
## Types stricts

```php
declare(strict_types=1);

function points(int $wins): int { return 3 * $wins; }
points('2'); // TypeError : en mode strict, '2' n'est pas converti en 2
```

Sans `strict_types`, PHP convertit silencieusement. Avec, une erreur de type saute tout de suite aux yeux.

## match

```php
$label = match (true) {
    $points >= 9 => 'en tête',
    $points >= 3 => 'dans la course',
    default      => 'en difficulté',
};
```

Contrairement à `switch` : comparaison stricte (`===`), une valeur renvoyée, pas de `break` oublié, et une erreur
`UnhandledMatchError` si aucun cas ne correspond.

## Enums

```php
enum Outcome: string
{
    case Win = 'V';
    case Draw = 'N';
    case Loss = 'D';
}

Outcome::Win->value;     // 'V'
Outcome::from('N');      // Outcome::Draw
```

## readonly et fonctions fléchées

```php
final class Team
{
    public function __construct(public readonly string $name) {}
}

$names = array_map(fn (Team $t) => $t->name, $teams);
```

## À retenir

- `declare(strict_types=1);` en tête de chaque fichier.
- `match` plutôt que `switch` ; un enum plutôt que des chaînes magiques.
