<?php

declare(strict_types=1);

final class TeamStats
{
    /** @param array<string, list<array{int, int}>> $results équipe => matchs joués, chacun [buts marqués, buts encaissés] */
    public function __construct(private readonly array $results) {}

    public function goalsPerMatch(string $team): float
    {
        $matches = $this->results[$team];
        $scored = array_sum(array_column($matches, 0));

        return $scored / count($matches);
    }

    public function bestAttack(): string
    {
        $best = null;
        foreach (array_keys($this->results) as $team) {
            if ($best === null || $this->goalsPerMatch($team) > $this->goalsPerMatch($best)) {
                $best = $team;
            }
        }

        return $best;
    }
}
