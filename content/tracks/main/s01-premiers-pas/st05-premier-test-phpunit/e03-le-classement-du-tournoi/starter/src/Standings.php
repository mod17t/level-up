<?php

declare(strict_types=1);

final class Standings
{
    /**
     * @param list<string> $teams équipes inscrites
     * @param list<array{home: string, away: string, homeGoals: int, awayGoals: int}> $matches matchs joués
     * @return list<array{team: string, played: int, points: int, diff: int}>
     */
    public static function compute(array $teams, array $matches): array
    {
        return [];
    }
}
