## Exemple commenté : la liste des alertes récentes

```php
final class Node
{
    public ?Node $next = null;
    public function __construct(public string $value) {}
}

final class AlertList
{
    private ?Node $head = null;

    public function pushFront(string $value): void
    {
        $node = new Node($value);
        $node->next = $this->head;    // 1. le nouveau nœud pointe vers l'ancienne tête
        $this->head = $node;          // 2. puis il devient la tête
    }

    public function at(int $k): ?string
    {
        $node = $this->head;
        for ($i = 0; $i < $k && $node !== null; $i++) {
            $node = $node->next;
        }
        return $node?->value;
    }
}
```

Explique ce code et ses coûts.
