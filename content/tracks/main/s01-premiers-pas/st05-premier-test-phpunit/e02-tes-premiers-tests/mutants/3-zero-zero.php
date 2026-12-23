<?php
// mutant: un 0-0 compte comme une défaite
declare(strict_types=1);

final class Points
{
    public static function forMatch(int $scored, int $conceded): int
    {
        if ($scored > $conceded) {
            return 3;
        }
        if ($scored === $conceded && $scored > 0) {
            return 1;
        }
        return 0;
    }

    public static function total(array $scores): int
    {
        $total = 0;
        foreach ($scores as [$scored, $conceded]) {
            $total += self::forMatch($scored, $conceded);
        }
        return $total;
    }
}
