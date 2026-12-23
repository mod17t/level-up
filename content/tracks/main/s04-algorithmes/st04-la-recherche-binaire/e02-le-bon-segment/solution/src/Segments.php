<?php

declare(strict_types=1);

final class Segments
{
    /**
     * @param list<int> $starts débuts des segments, triés par ordre croissant, sans doublon
     * @return int indice du dernier segment commencé au plus tard à $t, ou -1
     */
    public static function find(array $starts, int $t): int
    {
        $lo = 0;
        $hi = count($starts) - 1;
        $found = -1;
        while ($lo <= $hi) {
            $mid = intdiv($lo + $hi, 2);
            if ($starts[$mid] <= $t) {
                $found = $mid;      // candidat : peut-être y en a-t-il un plus tardif à droite
                $lo = $mid + 1;
            } else {
                $hi = $mid - 1;
            }
        }
        return $found;
    }
}
