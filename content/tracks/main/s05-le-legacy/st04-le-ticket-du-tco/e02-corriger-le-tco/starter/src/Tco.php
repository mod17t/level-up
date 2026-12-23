<?php

declare(strict_types=1);

final class Tco
{
    /**
     * @param array{bought_on: string, sold_on: ?string, price: float, resale: ?float, fuel: float,
     *              maintenance: float, insurance_monthly: float, km: int} $vehicle
     * @return array{months: int, total: float, per_km: ?float}
     */
    public static function compute(array $vehicle, string $today): array
    {
        // Repris tel quel de Fleet_TcoController::showAction().
        $end = $vehicle['sold_on'] ? $vehicle['sold_on'] : $today;
        $months = (int) ((strtotime($end) - strtotime($vehicle['bought_on'])) / 2592000);
        $tco = $vehicle['price'] + $vehicle['fuel'] + $vehicle['maintenance']
             + $vehicle['insurance_monthly'] * $months;

        return ['months' => $months, 'total' => round($tco, 2), 'per_km' => round($tco / $vehicle['km'], 3)];
    }
}
