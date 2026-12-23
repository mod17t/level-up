<?php

declare(strict_types=1);

final class Standings
{
    /**
     * @param list<string> $teams
     * @param list<array{id: string, home: string, away: string, homeGoals: int, awayGoals: int, forfeit: ?string}> $matches
     * @return list<array{team: string, played: int, won: int, drawn: int, lost: int, for: int, against: int, points: int}>
     */
    public static function compute(array $teams, array $matches): array
    {
        $table = [];
        foreach ($matches as $match) {
            $home = $match['home'];
            $away = $match['away'];
            $table[$home] ??= self::emptyRow($home);
            $table[$away] ??= self::emptyRow($away);

            $homeGoals = $match['homeGoals'];
            $awayGoals = $match['awayGoals'];

            self::record($table[$home], $homeGoals, $awayGoals);
            self::record($table[$away], $homeGoals, $awayGoals);
        }

        $rows = array_values($table);
        usort($rows, fn (array $a, array $b): int =>
            [$b['points'], $b['for'] - $b['against'], $b['for'], $a['team']]
            <=> [$a['points'], $a['for'] - $a['against'], $a['for'], $b['team']]);

        return $rows;
    }

    /** @param array{team: string, played: int, won: int, drawn: int, lost: int, for: int, against: int, points: int} $row */
    private static function record(array &$row, int $scored, int $conceded): void
    {
        $row['played']++;
        $row['for'] += $scored;
        $row['against'] += $conceded;
        if ($scored > $conceded) {
            $row['won']++;
            $row['points'] += 3;
        } elseif ($scored === $conceded) {
            $row['drawn']++;
            $row['points'] += 1;
        } else {
            $row['lost']++;
        }
    }

    /** @return array{team: string, played: int, won: int, drawn: int, lost: int, for: int, against: int, points: int} */
    private static function emptyRow(string $team): array
    {
        return ['team' => $team, 'played' => 0, 'won' => 0, 'drawn' => 0, 'lost' => 0, 'for' => 0, 'against' => 0, 'points' => 0];
    }
}
