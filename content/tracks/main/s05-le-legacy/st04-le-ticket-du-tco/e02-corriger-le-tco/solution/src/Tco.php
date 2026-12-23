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
        $months = self::holdingMonths($vehicle['bought_on'], $vehicle['sold_on'], $today);
        // La revente n'est connue (et déduite) qu'une fois le véhicule vendu.
        $depreciation = $vehicle['price'] - ($vehicle['sold_on'] !== null ? ($vehicle['resale'] ?? 0.0) : 0.0);
        $total = round(
            $depreciation + $vehicle['fuel'] + $vehicle['maintenance'] + $vehicle['insurance_monthly'] * $months,
            2,
        );

        return [
            'months' => $months,
            'total' => $total,
            'per_km' => $vehicle['km'] > 0 ? round($total / $vehicle['km'], 3) : null,
        ];
    }

    private static function holdingMonths(string $boughtOn, ?string $soldOn, string $today): int
    {
        $diff = (new DateTimeImmutable($boughtOn))->diff(new DateTimeImmutable($soldOn ?? $today));
        return $diff->y * 12 + $diff->m;
    }
}
