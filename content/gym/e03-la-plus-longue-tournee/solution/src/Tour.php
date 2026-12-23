<?php

declare(strict_types=1);

final class Tour
{
    /** @param list<int> $legs distances en km, dans l'ordre */
    public static function longest(array $legs, int $range): int
    {
        $best = 0;
        $sum = 0;
        $left = 0;
        foreach ($legs as $right => $km) {
            $sum += $km;
            // Trop long : on retire des trajets par la gauche jusqu'à rentrer dans l'autonomie.
            while ($sum > $range) {
                $sum -= $legs[$left++];
            }
            $best = max($best, $right - $left + 1);
        }
        return $best;
    }
}
