<?php

declare(strict_types=1);

final class TeamStats
{
    /** @param array<string, list<array{int, int}>> $results équipe => matchs joués, chacun [buts marqués, buts encaissés] */
    public function __construct(private readonly array $results) {}

    public function goalsPerMatch(string $team): float
    {
        if (!array_key_exists($team, $this->results)) {
            throw new InvalidArgumentException("Équipe inconnue : $team");
        }
        $matches = $this->results[$team];
        if ($matches === []) {
            return 0.0;
        }

        return array_sum(array_column($matches, 0)) / count($matches);
    }

    public function bestAttack(): ?string
    {
        $best = null;
        $bestAverage = 0.0;
        foreach (array_keys($this->results) as $team) {
            $average = $this->goalsPerMatch((string) $team);
            if ($best === null || $average > $bestAverage) {
                $best = (string) $team;
                $bestAverage = $average;
            }
        }

        return $best;
    }
}
