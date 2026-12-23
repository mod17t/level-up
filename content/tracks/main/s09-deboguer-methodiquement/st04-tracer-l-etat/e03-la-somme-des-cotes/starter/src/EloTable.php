<?php

declare(strict_types=1);

final class EloTable
{
    private const K = 32;
    private const START = 1500.0;

    /** @var array<string, float> */
    private array $ratings = [];

    public function play(string $home, string $away, float $homeScore): void
    {
        $this->ratings[$home] = $this->rating($home)
            + self::K * ($homeScore - $this->expected($this->rating($home), $this->rating($away)));
        $this->ratings[$away] = $this->rating($away)
            + self::K * ((1 - $homeScore) - $this->expected($this->rating($away), $this->rating($home)));
    }

    public function rating(string $team): float
    {
        return $this->ratings[$team] ?? self::START;
    }

    /** @return array<string, float> */
    public function ratings(): array
    {
        $ratings = $this->ratings;
        uksort($ratings, fn (string $a, string $b): int => [$ratings[$b], $a] <=> [$ratings[$a], $b]);
        return $ratings;
    }

    /** L'espérance de score d'une équipe cotée $a contre une équipe cotée $b. */
    private function expected(float $a, float $b): float
    {
        return 1 / (1 + 10 ** (($a - $b) / 400));
    }
}
