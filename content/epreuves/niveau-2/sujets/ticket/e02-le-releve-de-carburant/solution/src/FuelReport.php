<?php

declare(strict_types=1);

final class FuelReport
{
    /** Étape 1 : coût d'un plein, en centimes. */
    public static function cost(array $fill): int
    {
        return $fill['liters'] * $fill['priceCents'];
    }

    /**
     * Étape 2 : totaux par immatriculation (pleins invalides ignorés).
     *
     * @return array<string, array{plate: string, fills: int, liters: int, costCents: int}>
     */
    public static function totals(array $fills): array
    {
        $totals = [];
        foreach ($fills as $fill) {
            if ($fill['liters'] <= 0) {
                continue;
            }
            $plate = $fill['plate'];
            $totals[$plate] ??= ['plate' => $plate, 'fills' => 0, 'liters' => 0, 'costCents' => 0];
            $totals[$plate]['fills']++;
            $totals[$plate]['liters'] += $fill['liters'];
            $totals[$plate]['costCents'] += self::cost($fill);
        }
        return $totals;
    }

    /**
     * Étape 3 : le relevé, trié.
     *
     * @return list<array{plate: string, fills: int, liters: int, costCents: int}>
     */
    public static function byVehicle(array $fills): array
    {
        $rows = array_values(self::totals($fills));
        usort($rows, fn (array $a, array $b): int => [$b['costCents'], $a['plate']] <=> [$a['costCents'], $b['plate']]);
        return $rows;
    }
}
