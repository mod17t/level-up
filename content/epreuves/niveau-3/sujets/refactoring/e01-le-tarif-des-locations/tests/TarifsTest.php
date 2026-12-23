<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TarifsTest extends TestCase
{
    #[TestDox('calcul_tarif : des cas relevés en production')]
    public function test_caracterisation(): void
    {
        $this->assertEqualsWithDelta(105.0, calcul_tarif('citadine', 3, 250), 0.0001);
        $this->assertEqualsWithDelta(412.5, calcul_tarif('utilitaire', 7, 1200, 'pro'), 0.0001);
        $this->assertEqualsWithDelta(80.0, calcul_tarif('berline', 2, 240, 'fidele'), 0.0001);
    }

    #[TestDox('La structure : base, kilomètres en plus, total')]
    public function test_structure(): void
    {
        $this->assertSame(VehicleType::Citadine, VehicleType::fromLabel('citadine'));
        $this->assertEqualsWithDelta(105.0, RentalPricing::base(VehicleType::Citadine, 3), 0.0001);
        $this->assertEqualsWithDelta(15.0, RentalPricing::extraKm(VehicleType::Berline, 1, 170), 0.0001);
        $this->assertEqualsWithDelta(412.5, RentalPricing::total(VehicleType::Utilitaire, 7, 1200, 'pro'), 0.0001);
    }
}
