<?php

use PHPUnit\Framework\TestCase;

final class LegacyMaintenanceTest extends TestCase
{
    public function test_une_facture_ordinaire_compte_pour_son_montant(): void
    {
        $this->assertSame(320.0, LegacyMaintenance::total([['type' => 'pneus', 'amount' => 320.0]]));
    }

    public function test_une_facture_sous_garantie_ne_compte_pas(): void
    {
        $this->assertSame(320.0, LegacyMaintenance::total([
            ['type' => 'pneus', 'amount' => 320.0],
            ['type' => 'garantie', 'amount' => 900.0],
        ]));
    }

    public function test_garantie_avec_une_majuscule_compte_comme_une_facture_ordinaire(): void
    {
        $this->assertSame(500.0, LegacyMaintenance::total([['type' => 'Garantie', 'amount' => 500.0]]));
    }

    public function test_1000_euros_tout_rond_ne_beneficie_pas_de_la_remise(): void
    {
        $this->assertSame(1000.0, LegacyMaintenance::total([['type' => 'moteur', 'amount' => 1000.0]]));
    }

    public function test_au_dessus_de_1000_euros_la_remise_est_de_20_pour_cent(): void
    {
        $this->assertSame(1000.0, LegacyMaintenance::total([['type' => 'moteur', 'amount' => 1250.0]]));
    }

    public function test_le_total_est_arrondi_au_centime(): void
    {
        $this->assertSame(0.3, LegacyMaintenance::total([
            ['type' => 'lavage', 'amount' => 0.1],
            ['type' => 'lavage', 'amount' => 0.2],
        ]));
    }
}
