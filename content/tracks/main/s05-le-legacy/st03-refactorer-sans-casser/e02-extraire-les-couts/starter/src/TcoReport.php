<?php

declare(strict_types=1);

final class TcoReport
{
    /**
     * @param array{bought_on: string, sold_on: ?string, insurance_monthly: float} $vehicle
     * @param list<array{liters: float, price_per_liter: float}> $fills
     * @return array{fuel: float, months: int, insurance: float}
     */
    public static function build(array $vehicle, array $fills, string $today): array
    {
        // carburant : les pleins à 0 litre ou moins sont des erreurs de saisie, ignorées
        $fuel = 0.0;
        foreach ($fills as $f) {
            if ($f['liters'] <= 0) {
                continue;
            }
            $fuel += $f['liters'] * $f['price_per_liter'];
        }
        $fuel = round($fuel, 2);

        // durée de détention, en mois complets
        $start = new DateTimeImmutable($vehicle['bought_on']);
        $end = new DateTimeImmutable($vehicle['sold_on'] ?? $today);
        $diff = $start->diff($end);
        $months = $diff->y * 12 + $diff->m;

        // assurance
        $insurance = round($months * $vehicle['insurance_monthly'], 2);

        return ['fuel' => $fuel, 'months' => $months, 'insurance' => $insurance];
    }
}
