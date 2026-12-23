<?php

declare(strict_types=1);

final class Slots
{
    /**
     * @param list<array{0: int, 1: int}> $bookings
     * @return list<array{0: int, 1: int}>
     */
    public static function merge(array $bookings): array
    {
        usort($bookings, fn (array $a, array $b): int => $a[0] <=> $b[0]);
        $slots = [];
        foreach ($bookings as [$start, $end]) {
            $last = count($slots) - 1;
            if ($last >= 0 && $start <= $slots[$last][1]) {
                $slots[$last][1] = max($slots[$last][1], $end);   // chevauche ou touche : on prolonge
            } else {
                $slots[] = [$start, $end];
            }
        }
        return $slots;
    }
}
