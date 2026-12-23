<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FuelReportTest extends TestCase
{
    #[TestDox('Étape 1 : le coût d\'un plein')]
    public function test_etape_1(): void
    {
        $this->assertSame(7938, FuelReport::cost(['plate' => 'AB-123-CD', 'liters' => 42, 'priceCents' => 189]));
    }

    #[TestDox('Étape 2 : les totaux par véhicule')]
    public function test_etape_2(): void
    {
        $totals = FuelReport::totals([
            ['plate' => 'AB-123-CD', 'liters' => 40, 'priceCents' => 190],
            ['plate' => 'EF-456-GH', 'liters' => 30, 'priceCents' => 180],
            ['plate' => 'AB-123-CD', 'liters' => 10, 'priceCents' => 200],
        ]);
        $this->assertSame(['plate' => 'AB-123-CD', 'fills' => 2, 'liters' => 50, 'costCents' => 9600], $totals['AB-123-CD']);
        $this->assertSame(['plate' => 'EF-456-GH', 'fills' => 1, 'liters' => 30, 'costCents' => 5400], $totals['EF-456-GH']);
    }

    #[TestDox('Étape 3 : le relevé trié')]
    public function test_etape_3(): void
    {
        $rows = FuelReport::byVehicle([
            ['plate' => 'EF-456-GH', 'liters' => 30, 'priceCents' => 180],
            ['plate' => 'AB-123-CD', 'liters' => 40, 'priceCents' => 190],
        ]);
        $this->assertSame(['AB-123-CD', 'EF-456-GH'], array_column($rows, 'plate'));
        $this->assertSame([0, 1], array_keys($rows));
    }
}
