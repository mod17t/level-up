<?php
// mutant: le total oublie le dernier match
declare(strict_types=1);

final class Points
{
    public static function forMatch(int $scored, int $conceded): int
    {
        if ($scored > $conceded) {
            return 3;
        }
        if ($scored === $conceded) {
            return 1;
        }
        return 0;
    }

    public static function total(array $scores): int
    {
        $total = 0;
        foreach (array_slice($scores, 0, -1) as [$scored, $conceded]) {
            $total += self::forMatch($scored, $conceded);
        }
        return $total;
    }
}
