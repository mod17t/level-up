## Exemple commenté : le compteur d'une caméra

```php
final class EventCounter
{
    /** @var list<int> $prefix[$i] : événements des $i premières minutes */
    private array $prefix = [0];

    /** @param list<int> $events nombre d'événements de chaque minute */
    public function __construct(array $events)
    {
        foreach ($events as $count) {
            $this->prefix[] = $this->prefix[count($this->prefix) - 1] + $count;
        }
    }

    /** Événements des minutes $a à $b incluses. */
    public function between(int $a, int $b): int
    {
        return $this->prefix[$b + 1] - $this->prefix[$a];
    }
}
```

1. Le constructeur fait **tout le travail**, une fois : un passage sur les minutes.
2. `$this->prefix` commence par `0`, le préfixe vide : il a une case de plus que `$events`.
3. `between` ne boucle jamais : deux lectures et une soustraction, quelle que soit la longueur de la plage.
4. `$b + 1` : le préfixe qui **contient** la minute `$b`. Le préfixe `$a` contient tout ce qui précède `$a`.
