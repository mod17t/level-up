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
        $months = self::holdingMonths($vehicle['bought_on'], $vehicle['sold_on'], $today);

        return [
            'fuel' => self::fuelCost($fills),
            'months' => $months,
            'insurance' => self::insuranceCost($months, $vehicle['insurance_monthly']),
        ];
    }

    /** @param list<array{liters: float, price_per_liter: float}> $fills */
    public static function fuelCost(array $fills): float
    {
        $fuel = 0.0;
        foreach ($fills as $f) {
            if ($f['liters'] <= 0) {
                continue; // erreur de saisie
            }
            $fuel += $f['liters'] * $f['price_per_liter'];
        }
        return round($fuel, 2);
    }

    public static function holdingMonths(string $boughtOn, ?string $soldOn, string $today): int
    {
        $diff = (new DateTimeImmutable($boughtOn))->diff(new DateTimeImmutable($soldOn ?? $today));
        return $diff->y * 12 + $diff->m;
    }

    public static function insuranceCost(int $months, float $monthly): float
    {
        return round($months * $monthly, 2);
    }
}
