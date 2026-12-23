## Exemple commenté : chercher dans une table à chaînage

```php
final class TinyMap
{
    /** @var list<list<array{string, mixed}>> chaque case : une liste de paires [clé, valeur] */
    private array $buckets;

    public function __construct(private int $capacity = 8)
    {
        $this->buckets = array_fill(0, $capacity, []);
    }

    public function get(string $key): mixed
    {
        $index = self::hash($key) % $this->capacity;      // 1. la case
        foreach ($this->buckets[$index] as [$k, $value]) { // 2. sa liste
            if ($k === $key) {
                return $value;
            }
        }
        return null;
    }

    // hash() : FNV-1a, comme dans le cours.
}
```

Explique ce code et son coût.
