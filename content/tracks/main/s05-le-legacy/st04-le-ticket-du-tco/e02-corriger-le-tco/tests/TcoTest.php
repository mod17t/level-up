<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TcoTest extends TestCase
{
    #[TestDox("L'exemple du ticket : un véhicule vendu")]
    public function test_exemple(): void
    {
        $this->assertSame(['months' => 24, 'total' => 23080.0, 'per_km' => 0.385], Tco::compute([
            'bought_on' => '2024-01-15', 'sold_on' => '2026-01-15', 'price' => 30000.0, 'resale' => 14000.0,
            'fuel' => 4200.0, 'maintenance' => 1800.0, 'insurance_monthly' => 45.0, 'km' => 60000,
        ], '2026-11-30'));
    }

    #[TestDox('Du 1er janvier au 1er mars : 2 mois')]
    public function test_mois_courts(): void
    {
        $result = Tco::compute([
            'bought_on' => '2026-01-01', 'sold_on' => '2026-03-01', 'price' => 0.0, 'resale' => 0.0,
            'fuel' => 0.0, 'maintenance' => 0.0, 'insurance_monthly' => 45.0, 'km' => 1000,
        ], '2026-11-30');
        $this->assertSame(2, $result['months']);
        $this->assertSame(90.0, $result['total']);
    }
}
