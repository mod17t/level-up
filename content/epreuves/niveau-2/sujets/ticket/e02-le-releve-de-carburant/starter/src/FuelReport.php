<?php

declare(strict_types=1);

final class FuelReport
{
    /** Étape 1 : coût d'un plein, en centimes. */
    public static function cost(array $fill): int
    {
        return 0;
    }

    /**
     * Étape 2 : totaux par immatriculation (pleins invalides ignorés).
     *
     * @return array<string, array{plate: string, fills: int, liters: int, costCents: int}>
     */
    public static function totals(array $fills): array
    {
        return [];
    }

    /**
     * Étape 3 : le relevé, trié.
     *
     * @return list<array{plate: string, fills: int, liters: int, costCents: int}>
     */
    public static function byVehicle(array $fills): array
    {
        return [];
    }
}
