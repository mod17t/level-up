<?php

declare(strict_types=1);

final class MatchResult
{
    /** Issue du match pour l'équipe qui a marqué $scored buts et en a encaissé $conceded. */
    public static function outcome(int $scored, int $conceded): Outcome
    {
        return match (true) {
            $scored > $conceded => Outcome::Win,
            $scored === $conceded => Outcome::Draw,
            default => Outcome::Loss,
        };
    }

    /** Points rapportés : victoire 3, nul 1, défaite 0. */
    public static function points(Outcome $outcome): int
    {
        return match ($outcome) {
            Outcome::Win => 3,
            Outcome::Draw => 1,
            Outcome::Loss => 0,
        };
    }
}
