## Ticket FLO-641 · L'autoload PSR-4

Pour un outil qui vérifie que chaque classe est rangée au bon endroit, il faut reproduire la règle PSR-4.
`Psr4Map` (ci-contre) reçoit la section `autoload.psr-4` de `composer.json` et la normalise : chaque préfixe se
termine par `\`, chaque dossier par `/`. Complète `pathFor(string $class): ?string`, qui renvoie le chemin du fichier
de la classe, ou `null` si aucun préfixe ne correspond.

```php
$map = new Psr4Map(['Flotto\\' => 'src', 'Flotto\\Tests\\' => 'tests/']);
$map->pathFor('Flotto\\Fleet\\Vehicle');          // 'src/Fleet/Vehicle.php'
$map->pathFor('Flotto\\Tests\\Fleet\\VehicleTest'); // 'tests/Fleet/VehicleTest.php'
$map->pathFor('Symfony\\Component\\Yaml\\Yaml');    // null
```

Un nom de classe peut commencer par `\` (nom pleinement qualifié) : il désigne la même classe. Un nom égal au
préfixe lui-même ne désigne aucune classe.
