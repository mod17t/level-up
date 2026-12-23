<?php

declare(strict_types=1);

final class MatchResult
{
    /** Issue du match pour l'équipe qui a marqué $scored buts et en a encaissé $conceded. */
    public static function outcome(int $scored, int $conceded): Outcome
    {
        // À compléter
        return Outcome::Loss;
    }

    /** Points rapportés : victoire 3, nul 1, défaite 0. */
    public static function points(Outcome $outcome): int
    {
        // À compléter, avec match
        return 0;
    }
}
