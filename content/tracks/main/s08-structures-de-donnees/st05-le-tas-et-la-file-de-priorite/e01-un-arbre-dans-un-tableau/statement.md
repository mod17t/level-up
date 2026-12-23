## Exemple commenté : le tas des prochaines inspections

Les caméras à inspecter sont rangées par date (un nombre de jours). Le planificateur veut toujours la plus proche.

```php
final class InspectionHeap
{
    /** @var list<int> */
    private array $items = [];

    public function add(int $day): void
    {
        $this->items[] = $day;                 // à la fin : l'arbre reste complet
        $i = count($this->items) - 1;
        while ($i > 0) {
            $parent = intdiv($i - 1, 2);
            if ($this->items[$parent] <= $this->items[$i]) {
                break;                         // la règle du tas est respectée
            }
            [$this->items[$parent], $this->items[$i]] = [$this->items[$i], $this->items[$parent]];
            $i = $parent;
        }
    }

    public function soonest(): ?int
    {
        return $this->items[0] ?? null;        // O(1)
    }
}
```

Explique ce code.
