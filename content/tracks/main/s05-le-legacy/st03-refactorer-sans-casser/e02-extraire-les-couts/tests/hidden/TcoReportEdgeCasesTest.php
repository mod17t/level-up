<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TcoReportEdgeCasesTest extends TestCase
{
    #[TestDox('Les pleins à 0 litre ou moins sont toujours ignorés')]
    public function test_pleins_ignores(): void
    {
        $this->assertSame(36.0, TcoReport::fuelCost([
            ['liters' => 20.0, 'price_per_liter' => 1.8], ['liters' => 0.0, 'price_per_liter' => 1.8], ['liters' => -5.0, 'price_per_liter' => 1.8],
        ]));
        $this->assertSame(0.0, TcoReport::fuelCost([]));
    }

    #[TestDox('Le carburant est toujours arrondi au centime')]
    public function test_arrondi(): void
    {
        $this->assertSame(0.3, TcoReport::fuelCost([['liters' => 0.1, 'price_per_liter' => 1.0], ['liters' => 0.2, 'price_per_liter' => 1.0]]));
    }

    #[TestDox('Un véhicule vendu : la date de vente compte, pas la date du jour')]
    public function test_vendu(): void
    {
        $vehicle = ['bought_on' => '2023-03-15', 'sold_on' => '2025-03-14', 'insurance_monthly' => 39.9];
        $this->assertSame(['fuel' => 0.0, 'months' => 23, 'insurance' => 917.7], TcoReport::build($vehicle, [], '2026-11-30'));
        $this->assertSame(23, TcoReport::holdingMonths('2023-03-15', '2025-03-14', '2026-11-30'));
    }

    #[TestDox('Moins d\'un mois : 0 mois, 0 € d\'assurance')]
    public function test_moins_d_un_mois(): void
    {
        $this->assertSame(0, TcoReport::holdingMonths('2026-02-01', null, '2026-02-27'));
        $this->assertSame(0.0, TcoReport::insuranceCost(0, 45.0));
    }

    #[TestDox('L\'assurance est arrondie au centime')]
    public function test_assurance_arrondie(): void
    {
        $this->assertSame(119.7, TcoReport::insuranceCost(3, 39.9));
    }

    #[TestDox('build s\'appuie sur les trois méthodes extraites')]
    public function test_build_delegue(): void
    {
        $source = (string) file_get_contents(TCO_REPORT_SOURCE);
        $start = strpos($source, 'function build');
        $this->assertNotFalse($start, 'La méthode build doit rester dans TcoReport.');
        $next = strpos($source, 'function ', $start + 1);
        $body = $next === false ? substr($source, $start) : substr($source, $start, $next - $start);
        foreach (['fuelCost', 'holdingMonths', 'insuranceCost'] as $method) {
            $this->assertStringContainsString($method . '(', $body, 'build doit appeler chacune des trois méthodes extraites, pas garder sa propre copie du calcul.');
        }
        $this->assertStringNotContainsString('foreach', $body, 'Le calcul du carburant a été copié au lieu d’être déplacé : build ne doit plus le contenir.');
        $this->assertStringNotContainsString('DateTimeImmutable', $body, 'Le calcul de la durée a été copié au lieu d’être déplacé : build ne doit plus le contenir.');
    }
}
