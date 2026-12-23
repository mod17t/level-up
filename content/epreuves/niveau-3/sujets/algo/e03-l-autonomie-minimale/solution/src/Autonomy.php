<?php

declare(strict_types=1);

final class Autonomy
{
    /** @param non-empty-list<int> $legs */
    public static function minimum(array $legs, int $charges): int
    {
        $low = max($legs);
        $high = array_sum($legs);
        while ($low < $high) {
            $mid = intdiv($low + $high, 2);
            if (self::chargesNeeded($legs, $mid) <= $charges) {
                $high = $mid;
            } else {
                $low = $mid + 1;
            }
        }

        return $low;
    }

    /** Recharges nécessaires avec cette autonomie, en roulant le plus loin possible avant chaque recharge. */
    private static function chargesNeeded(array $legs, int $range): int
    {
        $charges = 0;
        $left = $range;
        foreach ($legs as $leg) {
            if ($leg > $left) {
                $charges++;
                $left = $range;
            }
            $left -= $leg;
        }

        return $charges;
    }
}
