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
        // Réclamation 3 : le tableau part des équipes inscrites, pas des matchs.
        $table = [];
        foreach ($teams as $team) {
            $table[$team] = self::emptyRow($team);
        }

        // Réclamation 2 : un match rejoué remplace le précédent (même id, le dernier gagne).
        $byId = [];
        foreach ($matches as $match) {
            unset($byId[$match['id']]);
            $byId[$match['id']] = $match;
        }

        foreach ($byId as $match) {
            self::validate($match, $table);
            $home = $match['home'];
            $away = $match['away'];

            // Réclamation 1 : le forfait compte 3-0 pour l'adversaire.
            [$homeGoals, $awayGoals] = match ($match['forfeit'] ?? null) {
                'home' => [0, 3],
                'away' => [3, 0],
                default => [$match['homeGoals'], $match['awayGoals']],
            };

            self::record($table[$home], $homeGoals, $awayGoals);
            // Réclamation 4 : du point de vue de l'équipe à l'extérieur, les buts sont inversés.
            self::record($table[$away], $awayGoals, $homeGoals);
        }

        $rows = array_values($table);
        usort($rows, fn (array $a, array $b): int =>
            [$b['points'], $b['for'] - $b['against'], $b['for'], $a['team']]
            <=> [$a['points'], $a['for'] - $a['against'], $a['for'], $b['team']]);

        return $rows;
    }

    /**
     * @param array<string, mixed> $match
     * @param array<string, mixed> $table
     */
    private static function validate(array $match, array $table): void
    {
        $id = $match['id'];
        if (!isset($table[$match['home']], $table[$match['away']])) {
            throw new InvalidArgumentException("Match $id : équipe non inscrite.");
        }
        if ($match['home'] === $match['away']) {
            throw new InvalidArgumentException("Match $id : une équipe ne joue pas contre elle-même.");
        }
        if ($match['homeGoals'] < 0 || $match['awayGoals'] < 0) {
            throw new InvalidArgumentException("Match $id : nombre de buts négatif.");
        }
        if (!in_array($match['forfeit'] ?? null, [null, 'home', 'away'], true)) {
            throw new InvalidArgumentException("Match $id : forfait inconnu.");
        }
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
