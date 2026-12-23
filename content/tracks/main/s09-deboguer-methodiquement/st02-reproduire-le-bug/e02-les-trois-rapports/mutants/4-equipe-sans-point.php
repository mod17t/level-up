<?php
// mutant: une équipe qui n'a marqué aucun point n'apparaît pas

declare(strict_types=1);

final class Ranking
{
    /**
     * Le classement : points (3 pour une victoire, 1 pour un nul), puis différence de buts, puis buts marqués,
     * puis nom (ordre alphabétique).
     *
     * @param list<array{string, string, int, int}> $matches [équipe à domicile, équipe à l'extérieur, buts domicile, buts extérieur]
     * @return list<string>
     */
    public static function of(array $matches): array
    {
        $table = [];
        foreach ($matches as [$home, $away, $homeGoals, $awayGoals]) {
            $table[$home] ??= ['points' => 0, 'for' => 0, 'against' => 0];
            $table[$away] ??= ['points' => 0, 'for' => 0, 'against' => 0];
            $table[$home]['for'] += $homeGoals;
            $table[$home]['against'] += $awayGoals;
            $table[$away]['for'] += $awayGoals;
            $table[$away]['against'] += $homeGoals;
            if ($homeGoals > $awayGoals) {
                $table[$home]['points'] += 3;
            } elseif ($homeGoals < $awayGoals) {
                $table[$away]['points'] += 3;
            } else {
                $table[$home]['points'] += 1;
                $table[$away]['points'] += 1;
            }
        }

        $teams = array_map('strval', array_keys(array_filter($table, fn (array $row) => $row['points'] > 0)));
        usort($teams, function (string $a, string $b) use ($table): int {
            $x = $table[$a];
            $y = $table[$b];
            return [$y['points'], $y['for'] - $y['against'], $y['for'], $a]
                <=> [$x['points'], $x['for'] - $x['against'], $x['for'], $b];
        });

        return $teams;
    }
}
