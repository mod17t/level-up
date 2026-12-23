## Exemple commenté : un rapport, une correction

```php
<?php
declare(strict_types=1);

final class Driver { public function __construct(public readonly string $name) {} }
final class Vehicle { public function __construct(public readonly string $plate, public readonly ?Driver $driver) {} }

function driverName(Vehicle $v): string
{
    return $v->driver->name;          // ligne 9
}
```

```
$ vendor/bin/phpstan analyse src --level 8
  9      Cannot access property $name on Driver|null.
```

La correction :

```php
function driverName(Vehicle $v): string
{
    if ($v->driver === null) {
        return 'non attribué';
    }
    return $v->driver->name;          // ici, PHPStan sait que $v->driver est un Driver
}
```

Après un test `=== null` qui sort de la fonction, PHPStan **affine** le type : sous le `if`, `$v->driver` ne peut
plus être `null`. Explique ce rapport et cette correction.
