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
        // Les deux cotes d'avant le match, lues avant toute mise à jour.
        $homeRating = $this->rating($home);
        $awayRating = $this->rating($away);

        $this->ratings[$home] = $homeRating + self::K * ($homeScore - $this->expected($homeRating, $awayRating));
        $this->ratings[$away] = $awayRating + self::K * ((1 - $homeScore) - $this->expected($awayRating, $homeRating));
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
        return 1 / (1 + 10 ** (($b - $a) / 400));
    }
}
