<?php

use PHPUnit\Framework\TestCase;

final class LegacyMaintenanceTest extends TestCase
{
    public function test_une_facture_ordinaire_compte_pour_son_montant(): void
    {
        $this->assertSame(320.0, LegacyMaintenance::total([['type' => 'pneus', 'amount' => 320.0]]));
    }

    // Ajoute tes tests de caractérisation ici.
}
