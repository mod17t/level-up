<?php

declare(strict_types=1);

final class Dashboard
{
    /** @var list<int> $prefix[$i] : événements des $i premières minutes ($prefix[0] = 0) */
    private array $prefix = [0];

    /** @param list<int> $events nombre d'événements de chaque minute */
    public function __construct(array $events)
    {
        // Remplis $this->prefix en un seul passage.
    }

    /** Événements des minutes $from à $to incluses, bornes ramenées à la journée. */
    public function between(int $from, int $to): int
    {
        return 0;
    }

    /** Début de la fenêtre de $length minutes la plus chargée (la plus tôt à égalité). */
    public function busiestWindow(int $length): int
    {
        return 0;
    }
}
