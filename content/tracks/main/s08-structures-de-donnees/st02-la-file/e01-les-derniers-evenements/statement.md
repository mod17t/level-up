## Exemple commenté : garder les 1 000 derniers

Version d'origine, sur chaque caméra :

```php
$this->events[] = $event;
if (count($this->events) > 1000) {
    array_shift($this->events);
}
```

Nouvelle version :

```php
final class LastEvents
{
    /** @var array<int, string> */
    private array $slots = [];
    private int $next = 0;     // où écrire la prochaine fois

    public function __construct(private readonly int $capacity) {}

    public function add(string $event): void
    {
        $this->slots[$this->next] = $event;
        $this->next = ($this->next + 1) % $this->capacity;
    }

    /** @return list<string> du plus ancien au plus récent */
    public function latest(): array
    {
        if (count($this->slots) < $this->capacity) {
            return array_values($this->slots);
        }
        $out = [];
        for ($i = 0; $i < $this->capacity; $i++) {
            $out[] = $this->slots[($this->next + $i) % $this->capacity];
        }
        return $out;
    }
}
```

Explique ce changement.
