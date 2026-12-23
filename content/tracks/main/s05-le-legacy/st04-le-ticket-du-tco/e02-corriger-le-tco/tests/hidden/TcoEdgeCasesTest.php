<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TcoEdgeCasesTest extends TestCase
{
    private static function vehicle(array $override): array
    {
        return $override + [
            'bought_on' => '2025-01-01', 'sold_on' => null, 'price' => 20000.0, 'resale' => null,
            'fuel' => 0.0, 'maintenance' => 0.0, 'insurance_monthly' => 0.0, 'km' => 10000,
        ];
    }

    #[TestDox('Non vendu : la revente estimée n\'est pas déduite')]
    public function test_non_vendu(): void
    {
        $r = Tco::compute(self::vehicle(['resale' => 9000.0]), '2025-06-01');
        $this->assertSame(20000.0, $r['total'], 'Une revente estimée ne se déduit pas tant que le véhicule n\'est pas vendu.');
    }

    #[TestDox('Vendu sans valeur de revente renseignée')]
    public function test_vendu_sans_revente(): void
    {
        $this->assertSame(20000.0, Tco::compute(self::vehicle(['sold_on' => '2025-06-01']), '2026-01-01')['total']);
    }

    #[TestDox('Véhicule neuf, 0 km : pas de coût au kilomètre, pas de plantage')]
    public function test_zero_km(): void
    {
        $r = Tco::compute(self::vehicle(['km' => 0]), '2025-01-20');
        $this->assertNull($r['per_km']);
        $this->assertSame(0, $r['months']);
    }

    #[TestDox('Sur deux ans moins un jour : 23 mois')]
    public function test_presque_deux_ans(): void
    {
        $r = Tco::compute(self::vehicle(['bought_on' => '2023-01-31', 'insurance_monthly' => 10.0]), '2025-01-30');
        $this->assertSame(23, $r['months']);
        $this->assertSame(20230.0, $r['total']);
    }

    #[TestDox('La date de vente compte, pas la date du jour')]
    public function test_date_de_vente(): void
    {
        $r = Tco::compute(self::vehicle(['sold_on' => '2025-04-01', 'resale' => 15000.0, 'insurance_monthly' => 50.0]), '2026-11-30');
        $this->assertSame(3, $r['months']);
        $this->assertSame(5150.0, $r['total']);
    }

    #[TestDox('Arrondis : au centime pour le total, au millième pour le kilomètre')]
    public function test_arrondis(): void
    {
        $r = Tco::compute(self::vehicle(['price' => 0.1, 'fuel' => 0.2, 'km' => 3]), '2025-01-02');
        $this->assertSame(0.3, $r['total']);
        $this->assertSame(0.1, $r['per_km']);
        $r = Tco::compute(self::vehicle(['price' => 10.004, 'km' => 4]), '2025-01-02');
        $this->assertSame(2.5, $r['per_km'], 'Le coût au kilomètre se calcule sur le total déjà arrondi au centime.');
    }
}
