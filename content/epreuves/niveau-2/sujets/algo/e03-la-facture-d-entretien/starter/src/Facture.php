<?php

declare(strict_types=1);

final class Facture
{
    /** @param list<int> $lignesHt */
    public static function totalTtc(array $lignesHt, int $taux): int
    {
        return 0;
    }

    public static function htDepuisTtc(int $ttc, int $taux): int
    {
        return 0;
    }
}
