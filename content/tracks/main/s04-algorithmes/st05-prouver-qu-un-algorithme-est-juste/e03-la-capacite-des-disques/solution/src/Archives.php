<?php

declare(strict_types=1);

final class Archives
{
    /**
     * @param list<int> $sizes tailles des segments en Mo, dans l'ordre d'enregistrement
     * @return int la plus petite capacité de disque (Mo) qui permet de tout archiver sur au plus $disks disques
     */
    public static function minCapacity(array $sizes, int $disks): int
    {
        if ($disks < 1) {
            throw new InvalidArgumentException('Il faut au moins un disque.');
        }
        if ($sizes === []) {
            return 0;
        }
        // Invariant : $hi suffit, toute capacité < $lo ne suffit pas.
        $lo = max($sizes);
        $hi = array_sum($sizes);
        while ($lo < $hi) {
            $mid = intdiv($lo + $hi, 2);
            if (self::fits($sizes, $disks, $mid)) {
                $hi = $mid;
            } else {
                $lo = $mid + 1;
            }
        }
        return $lo;
    }

    /** Vrai si les segments tiennent sur au plus $disks disques de capacité $capacity (remplissage glouton). */
    private static function fits(array $sizes, int $disks, int $capacity): bool
    {
        $used = 1;
        $load = 0;
        foreach ($sizes as $size) {
            if ($load + $size > $capacity) {
                $used++;
                $load = 0;
                if ($used > $disks) {
                    return false;
                }
            }
            $load += $size;
        }
        return true;
    }
}
