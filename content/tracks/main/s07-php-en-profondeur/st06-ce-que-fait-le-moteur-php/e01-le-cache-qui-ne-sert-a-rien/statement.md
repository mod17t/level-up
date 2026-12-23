## Exemple commenté : un cache mal placé

Une page de FlottO affiche le coût de chaque véhicule et lit les tarifs de carburant en base. Pour « accélérer », un
collègue a ajouté :

```php
final class FuelPrices
{
    /** @var array<string, int>|null */
    private static ?array $cache = null;

    public static function all(PDO $db): array
    {
        if (self::$cache === null) {
            self::$cache = $db->query('SELECT fuel, cents FROM fuel_prices')->fetchAll(PDO::FETCH_KEY_PAIR);
        }
        return self::$cache;
    }
}
```

Le profileur montre toujours **une** requête `fuel_prices` par chargement de page, à chaque fois. En revanche, sur
une page qui appelle `FuelPrices::all()` quarante fois, il n'y en a plus qu'une au lieu de quarante. Explique ce
comportement.
