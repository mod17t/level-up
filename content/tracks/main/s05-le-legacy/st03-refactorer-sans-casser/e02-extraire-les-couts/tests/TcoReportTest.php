<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TcoReportTest extends TestCase
{
    #[TestDox('build : mêmes résultats qu\'avant')]
    public function test_build(): void
    {
        $vehicle = ['bought_on' => '2025-01-10', 'sold_on' => null, 'insurance_monthly' => 45.0];
        $fills = [['liters' => 40.0, 'price_per_liter' => 1.8], ['liters' => 35.5, 'price_per_liter' => 1.9]];
        $this->assertSame(['fuel' => 139.45, 'months' => 10, 'insurance' => 450.0], TcoReport::build($vehicle, $fills, '2025-11-20'));
    }

    #[TestDox('fuelCost est extraite')]
    public function test_fuel_cost(): void
    {
        $this->assertSame(72.0, TcoReport::fuelCost([['liters' => 40.0, 'price_per_liter' => 1.8]]));
    }

    #[TestDox('holdingMonths est extraite')]
    public function test_holding_months(): void
    {
        $this->assertSame(2, TcoReport::holdingMonths('2026-01-01', '2026-03-01', '2026-06-30'));
    }

    #[TestDox('insuranceCost est extraite')]
    public function test_insurance_cost(): void
    {
        $this->assertSame(90.0, TcoReport::insuranceCost(2, 45.0));
    }
}
