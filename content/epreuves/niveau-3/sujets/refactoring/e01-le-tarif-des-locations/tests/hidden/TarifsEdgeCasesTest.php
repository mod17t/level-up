<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TarifsEdgeCasesTest extends TestCase
{
    private const TYPES = ['citadine', 'utilitaire', 'berline', 'cabriolet', ''];
    private const DAYS = [-1, 0, 1, 2, 6, 7, 8, 14];
    private const KMS = [0, 99, 100, 101, 150, 240, 700, 840, 841, 2000];
    private const CLIENTS = ['', 'pro', 'fidele', 'PRO', 'particulier'];

    #[TestDox('calcul_tarif délègue, sans rien changer sur 2 000 combinaisons')]
    public function test_delegation(): void
    {
        $f = new ReflectionFunction('calcul_tarif');
        $body = implode('', array_slice(file($f->getFileName()), $f->getStartLine() - 1, $f->getEndLine() - $f->getStartLine() + 1));
        foreach (['0.25', '0.35', '0.9', '150', '120'] as $constant) {
            $this->assertStringNotContainsString($constant, $body, "calcul_tarif calcule encore elle-même ($constant) : ce travail revient à RentalPricing.");
        }
        foreach (self::TYPES as $type) {
            foreach (self::DAYS as $days) {
                foreach (self::KMS as $km) {
                    foreach (self::CLIENTS as $client) {
                        $this->assertEqualsWithDelta(
                            self::legacy($type, $days, $km, $client),
                            calcul_tarif($type, $days, $km, $client),
                            0.0001,
                            "calcul_tarif('$type', $days, $km, '$client') ne donne plus le même prix.",
                        );
                    }
                }
            }
        }
    }

    #[TestDox('RentalPricing::total : identique à calcul_tarif')]
    public function test_total(): void
    {
        foreach (self::TYPES as $type) {
            foreach (self::DAYS as $days) {
                foreach (self::KMS as $km) {
                    foreach (self::CLIENTS as $client) {
                        $this->assertEqualsWithDelta(
                            self::legacy($type, $days, $km, $client),
                            RentalPricing::total(VehicleType::fromLabel($type), $days, $km, $client),
                            0.0001,
                            "RentalPricing::total pour '$type', $days jour(s), $km km, client '$client'.",
                        );
                    }
                }
            }
        }
    }

    #[TestDox('Les libellés')]
    public function test_libelles(): void
    {
        $this->assertSame(VehicleType::Utilitaire, VehicleType::fromLabel('utilitaire'));
        $this->assertSame(VehicleType::Berline, VehicleType::fromLabel('berline'));
        $this->assertSame(VehicleType::Berline, VehicleType::fromLabel('cabriolet'), 'Un libellé inconnu est tarifé comme une berline.');
    }

    #[TestDox('Le prix des jours')]
    public function test_base(): void
    {
        $this->assertEqualsWithDelta(360.0, RentalPricing::base(VehicleType::Utilitaire, 6), 0.0001);
        $this->assertEqualsWithDelta(360.0, RentalPricing::base(VehicleType::Utilitaire, 7), 0.0001, 'À partir de 7 jours, un jour est offert.');
        $this->assertEqualsWithDelta(455.0, RentalPricing::base(VehicleType::Citadine, 14), 0.0001, 'Un seul jour offert, même au-delà de 7 jours.');
    }

    #[TestDox('Les kilomètres en plus')]
    public function test_extra_km(): void
    {
        $this->assertEqualsWithDelta(0.0, RentalPricing::extraKm(VehicleType::Citadine, 2, 200), 0.0001, 'Pile le forfait : rien en plus.');
        $this->assertEqualsWithDelta(0.25, RentalPricing::extraKm(VehicleType::Citadine, 2, 201), 0.0001);
        $this->assertEqualsWithDelta(17.5, RentalPricing::extraKm(VehicleType::Utilitaire, 1, 200), 0.0001);
    }

    /** L'ancienne version, telle qu'elle était avant le ticket. */
    private static function legacy($type, $jours, $km, $client = '')
    {
        if ($jours <= 0) return 0;
        if ($type == 'citadine') { $prix = 35; $inclus = 100; $sup = 0.25; }
        elseif ($type == 'utilitaire') { $prix = 60; $inclus = 150; $sup = 0.35; }
        else { $prix = 45; $inclus = 120; $sup = 0.30; }
        $total = $prix * $jours;
        if ($jours >= 7) {
            $total = $total - $prix;
        }
        $kmInclus = $inclus * $jours;
        if ($km > $kmInclus) {
            $total = $total + ($km - $kmInclus) * $sup;
        }
        if ($client == 'pro' && $type != 'utilitaire') {
            $total = $total * 0.9;
        }
        if ($client == 'fidele') {
            $total = $total - 10;
            if ($total < 0) $total = 0;
        }
        return round($total, 2);
    }
}
