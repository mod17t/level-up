## Exemple commenté : l'historique de l'éditeur

```php
final class EditHistory
{
    /** @var list<string> */
    private array $done = [];
    /** @var list<string> */
    private array $undone = [];

    public function apply(string $action): void
    {
        $this->done[] = $action;
        $this->undone = [];             // une nouvelle action rend le rétablissement impossible
    }

    public function undo(): ?string
    {
        $action = array_pop($this->done);   // null si la pile est vide
        if ($action !== null) {
            $this->undone[] = $action;
        }
        return $action;
    }

    public function redo(): ?string
    {
        $action = array_pop($this->undone);
        if ($action !== null) {
            $this->done[] = $action;
        }
        return $action;
    }
}
```

Explique ce code.
