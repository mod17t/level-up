<?php
// mutant: une victoire rapporte 2 points
declare(strict_types=1);

final class Points
{
    public static function forMatch(int $scored, int $conceded): int
    {
        if ($scored > $conceded) {
            return 2;
        }
        if ($scored === $conceded) {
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
