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
        $rows = [];
        foreach ($teams as $team) {
            $rows[$team] = ['team' => $team, 'played' => 0, 'points' => 0, 'diff' => 0];
        }
        foreach ($matches as $m) {
            self::record($rows[$m['home']], $m['homeGoals'], $m['awayGoals']);
            self::record($rows[$m['away']], $m['awayGoals'], $m['homeGoals']);
        }
        $rows = array_values($rows);
        usort($rows, fn (array $a, array $b): int => $b['points'] <=> $a['points']
            ?: $b['diff'] <=> $a['diff']
            ?: $a['team'] <=> $b['team']);
        return $rows;
    }

    /** @param array{team: string, played: int, points: int, diff: int} $row */
    private static function record(array &$row, int $scored, int $conceded): void
    {
        $row['played']++;
        $row['diff'] += $scored - $conceded;
        $row['points'] += match (true) {
            $scored > $conceded => 3,
            $scored === $conceded => 1,
            default => 0,
        };
    }
}
