<?php

declare(strict_types=1);

final class Odometer
{
    /** @param list<int> $readings */
    public static function firstDecrease(array $readings): int
    {
        for ($i = 1, $n = count($readings); $i < $n; $i++) {
            if ($readings[$i] < $readings[$i - 1]) {
                return $i;
            }
        }
        return -1;
    }
}
