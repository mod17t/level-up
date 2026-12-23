<?php

declare(strict_types=1);

final class Leaderboard
{
    /**
     * Les lignes du classement exporté, du plus grand total au plus petit (à égalité, par ordre alphabétique) :
     * « Nom : total pts ».
     *
     * @param list<array{name: string, points: int, bonus: int}> $players
     * @return list<string>
     */
    public static function export(array $players): array
    {
        foreach ($players as &$player) {
            $player['name'] = ucfirst(trim($player['name']));
            $player['total'] = $player['points'] + $player['bonus'];
        }
        unset($player); // sans cela, $player reste une référence vers le dernier élément du tableau

        $rows = [];
        foreach ($players as $player) {
            $rows[] = $player;
        }
        usort($rows, fn (array $a, array $b) => [$b['total'], $a['name']] <=> [$a['total'], $b['name']]);

        return array_map(fn (array $row) => sprintf('%s : %d pts', $row['name'], $row['total']), $rows);
    }

    /**
     * Les $n premières lignes du classement.
     *
     * @param list<array{name: string, points: int, bonus: int}> $players
     * @return list<string>
     */
    public static function top(array $players, int $n): array
    {
        return array_slice(self::export($players), 0, $n);
    }
}
