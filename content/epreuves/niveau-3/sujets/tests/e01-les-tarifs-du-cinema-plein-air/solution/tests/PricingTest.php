<?php

use PHPUnit\Framework\TestCase;

final class PricingTest extends TestCase
{
    public function test_un_adulte_paie_le_plein_tarif(): void
    {
        $this->assertSame(900, Pricing::seat(30, false, 'lundi', '20:30'));
    }

    public function test_la_limite_d_age_des_enfants(): void
    {
        $this->assertSame(350, Pricing::seat(11, false, 'lundi', '20:30'));
        $this->assertSame(900, Pricing::seat(12, false, 'lundi', '20:30'));
    }

    public function test_la_limite_d_age_des_seniors(): void
    {
        $this->assertSame(900, Pricing::seat(64, false, 'lundi', '20:30'));
        $this->assertSame(600, Pricing::seat(65, false, 'lundi', '20:30'));
    }

    public function test_un_senior_etudiant_a_le_tarif_senior(): void
    {
        $this->assertSame(600, Pricing::seat(67, true, 'lundi', '20:30'));
        $this->assertSame(600, Pricing::seat(67, true, 'mercredi', '20:30'));
    }

    public function test_le_tarif_etudiant_selon_le_jour(): void
    {
        $this->assertSame(500, Pricing::seat(20, true, 'mercredi', '20:30'));
        $this->assertSame(650, Pricing::seat(20, true, 'lundi', '20:30'));
        $this->assertSame(650, Pricing::seat(20, true, 'samedi', '20:30'));
    }

    public function test_la_seance_de_22_h_pile_est_tardive(): void
    {
        $this->assertSame(900, Pricing::seat(30, false, 'lundi', '21:59'));
        $this->assertSame(800, Pricing::seat(30, false, 'lundi', '22:00'));
    }

    public function test_une_seance_tardive_ne_descend_pas_sous_300(): void
    {
        $this->assertSame(300, Pricing::seat(8, false, 'lundi', '22:30'));
        $this->assertSame(400, Pricing::seat(20, true, 'mercredi', '22:30'));
    }
}
