<?php

declare(strict_types=1);

final class Tank
{
    /** @param list<int> $deltas */
    public static function balancedPeriods(array $deltas): int
    {
        // Une période [i, j] est équilibrée quand le niveau cumulé après j égale le niveau cumulé avant i.
        $seen = [0 => 1];
        $level = 0;
        $count = 0;
        foreach ($deltas as $delta) {
            $level += $delta;
            $count += $seen[$level] ?? 0;
            $seen[$level] = ($seen[$level] ?? 0) + 1;
        }
        return $count;
    }
}
