## Le pont avec la saison 6

Dans la saison 6, `Price`, `PricingRule` et `Checkout` déclaraient leurs types partout, et
`declare(strict_types=1);` refusait toute conversion silencieuse. Mais PHP ne vérifie un type qu'**au moment où la
ligne s'exécute**. Un bug dans une branche que personne n'a parcourue attend son heure.

## L'analyse statique

PHPStan lit ton code **sans l'exécuter** et raisonne sur les types. Il trouve, en quelques secondes, des bugs que
les tests ne couvrent pas :

```php
final class Vehicle
{
    public function __construct(public readonly string $plate, public readonly ?Driver $driver) {}
}

function driverName(Vehicle $v): string
{
    return $v->driver->name;
}
```

```
 ------ ---------------------------------------------------------
  Line   src/Report.php
 ------ ---------------------------------------------------------
  9      Cannot access property $name on Driver|null.
 ------ ---------------------------------------------------------
```

Le type `?Driver` dit qu'un véhicule peut ne pas avoir de conducteur. PHPStan te demande : « et dans ce cas ? ».

## Les `false` cachés des fonctions natives

Beaucoup de fonctions historiques de PHP renvoient `false` en cas d'échec : `end([])`, `array_search` quand rien
n'est trouvé, `strpos` quand la sous-chaîne est absente. Et `false` se comporte souvent comme `0` :

```php
$vehicles[array_search('ZZ-999-ZZ', $plates)]   // false → $vehicles[0] : le premier véhicule !
```

PHPStan signale `int|false` là où tu attends un `int`. C'est à toi de traiter le `false`.

## Dire ce que PHP ne sait pas dire

```php
/**
 * @param list<Vehicle> $vehicles
 * @return array<string, int>  kilométrage par plaque
 */
function mileageByPlate(array $vehicles): array
```

PHP ne voit qu'un `array` ; PHPStan vérifie que tu y mets bien des `Vehicle` et que tu renvoies des entiers indexés
par des chaînes.

## Au travail

PHPStan se lance avec `vendor/bin/phpstan analyse src --level 8`. Sur un projet existant, on enregistre une
**baseline** des erreurs déjà présentes : le code neuf doit être propre, et l'ancien ne peut que s'améliorer.
