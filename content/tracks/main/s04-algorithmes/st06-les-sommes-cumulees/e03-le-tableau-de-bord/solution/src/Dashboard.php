<?php

declare(strict_types=1);

final class Dashboard
{
    /** @var list<int> $prefix[$i] : événements des $i premières minutes ($prefix[0] = 0) */
    private array $prefix = [0];

    /** @param list<int> $events nombre d'événements de chaque minute */
    public function __construct(array $events)
    {
        foreach ($events as $count) {
            $this->prefix[] = $this->prefix[count($this->prefix) - 1] + $count;
        }
    }

    /** Événements des minutes $from à $to incluses, bornes ramenées à la journée. */
    public function between(int $from, int $to): int
    {
        $minutes = count($this->prefix) - 1;
        $from = max($from, 0);
        $to = min($to, $minutes - 1);
        if ($from > $to) {
            return 0;
        }
        return $this->prefix[$to + 1] - $this->prefix[$from];
    }

    /** Début de la fenêtre de $length minutes la plus chargée (la plus tôt à égalité). */
    public function busiestWindow(int $length): int
    {
        $minutes = count($this->prefix) - 1;
        if ($length < 1 || $length > $minutes) {
            throw new InvalidArgumentException("Fenêtre de $length minutes impossible sur une journée de $minutes minutes.");
        }
        $best = 0;
        $bestCount = -1;
        for ($start = 0; $start + $length <= $minutes; $start++) {
            $count = $this->prefix[$start + $length] - $this->prefix[$start];
            if ($count > $bestCount) {
                $best = $start;
                $bestCount = $count;
            }
        }
        return $best;
    }
}
