<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FuelReportEdgeCasesTest extends TestCase
{
    #[TestDox('Les pleins à 0 litre ou moins sont ignorés')]
    public function test_invalides(): void
    {
        $totals = FuelReport::totals([
            ['plate' => 'AA-100-AA', 'liters' => 0, 'priceCents' => 190],
            ['plate' => 'AA-100-AA', 'liters' => 20, 'priceCents' => 190],
            ['plate' => 'BB-200-BB', 'liters' => -15, 'priceCents' => 190],
        ]);
        $this->assertSame(['plate' => 'AA-100-AA', 'fills' => 1, 'liters' => 20, 'costCents' => 3800], $totals['AA-100-AA'] ?? null, 'Un plein à 0 litre ne compte ni dans les pleins, ni dans les litres.');
        $this->assertArrayNotHasKey('BB-200-BB', $totals, 'Un véhicule qui n’a que des pleins invalides n’apparaît pas.');
    }

    #[TestDox('À coût égal, par immatriculation')]
    public function test_egalite(): void
    {
        $rows = FuelReport::byVehicle([
            ['plate' => 'ZZ-900-ZZ', 'liters' => 10, 'priceCents' => 200],
            ['plate' => 'MM-500-MM', 'liters' => 50, 'priceCents' => 100],
            ['plate' => 'CC-300-CC', 'liters' => 20, 'priceCents' => 100],
            ['plate' => 'AA-100-AA', 'liters' => 1, 'priceCents' => 100],
        ]);
        $this->assertSame(['MM-500-MM', 'CC-300-CC', 'ZZ-900-ZZ', 'AA-100-AA'], array_column($rows, 'plate'), 'Coût décroissant, puis immatriculation croissante.');
    }

    #[TestDox('Aucun plein')]
    public function test_vide(): void
    {
        $this->assertSame([], FuelReport::byVehicle([]), 'Sans plein, le relevé est vide.');
    }

    #[TestDox('Les lignes complètes du relevé')]
    public function test_lignes(): void
    {
        $rows = FuelReport::byVehicle([
            ['plate' => 'AA-100-AA', 'liters' => 10, 'priceCents' => 150],
            ['plate' => 'AA-100-AA', 'liters' => 5, 'priceCents' => 200],
        ]);
        $this->assertSame([['plate' => 'AA-100-AA', 'fills' => 2, 'liters' => 15, 'costCents' => 2500]], $rows, 'Chaque ligne donne l’immatriculation, le nombre de pleins, les litres et le coût.');
    }
}
