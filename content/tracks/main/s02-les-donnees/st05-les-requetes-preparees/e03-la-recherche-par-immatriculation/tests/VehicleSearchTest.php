<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VehicleSearchTest extends TestCase
{
    #[TestDox('Les véhicules en service qui commencent par la saisie, triés')]
    public function test_recherche_normale(): void
    {
        $this->assertSame(['AB-123-CD', 'AB-145-EF'], VehicleSearch::byPlatePrefix(sampleFleet(), 'AB-1'));
    }

    #[TestDox("L'injection du testeur ne renvoie rien")]
    public function test_injection(): void
    {
        $this->assertSame([], VehicleSearch::byPlatePrefix(sampleFleet(), "' OR 1=1 -- "), 'La saisie a modifié la requête : tout le parc s\'affiche.');
    }
}
