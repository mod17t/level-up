<?php

use PHPUnit\Framework\TestCase;

final class PricingTest extends TestCase
{
    public function test_un_adulte_paie_le_plein_tarif(): void
    {
        $this->assertSame(900, Pricing::seat(30, false, 'lundi', '20:30'));
    }

    // Ajoute tes tests ici.
}
