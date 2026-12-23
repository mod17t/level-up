<?php

declare(strict_types=1);

final class Bisect
{
    /** @param callable(int): bool $isBroken */
    public static function firstBroken(int $count, callable $isBroken): int
    {
        // Invariant : toutes les versions < $low sont saines, toutes celles >= $high sont cassées (ou hors limites).
        $low = 0;
        $high = $count;
        while ($low < $high) {
            $mid = intdiv($low + $high, 2);
            if ($isBroken($mid)) {
                $high = $mid;
            } else {
                $low = $mid + 1;
            }
        }
        return $low < $count ? $low : -1;
    }
}
