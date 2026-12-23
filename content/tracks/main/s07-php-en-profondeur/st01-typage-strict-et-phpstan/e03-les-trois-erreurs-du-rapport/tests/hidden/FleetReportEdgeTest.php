<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FleetReportEdgeTest extends TestCase
{
    #[TestDox('Un véhicule sans aucun relevé n\'a pas de dernier relevé')]
    public function test_sans_releve(): void
    {
        $this->assertNull(FleetReport::lastReading(new Vehicle('EF-456-GH', null, [])));
    }

    #[TestDox('Un relevé à 0 km reste 0, pas null')]
    public function test_releve_zero(): void
    {
        $this->assertSame(0, FleetReport::lastReading(new Vehicle('NE-000-UF', null, [0])));
    }

    #[TestDox('Le relevé le plus récent, même si le compteur a été remplacé')]
    public function test_compteur_remplace(): void
    {
        $this->assertSame(
            300,
            FleetReport::lastReading(new Vehicle('CO-111-MP', null, [15400, 300])),
            "Les relevés sont rangés du plus ancien au plus récent : le dernier relevé n'est pas forcément le plus grand."
        );
    }

    #[TestDox('Une plaque absente ne renvoie aucun véhicule (et surtout pas le premier)')]
    public function test_plaque_absente(): void
    {
        $fleet = [new Vehicle('AB-123-CD', null, []), new Vehicle('EF-456-GH', null, [])];
        $this->assertNull(FleetReport::findByPlate($fleet, 'ZZ-999-ZZ'));
    }

    #[TestDox('La plaque cherchée renvoie le bon véhicule, même le premier')]
    public function test_plaque_trouvee(): void
    {
        $a = new Vehicle('AB-123-CD', null, []);
        $b = new Vehicle('EF-456-GH', null, []);
        $this->assertSame($b, FleetReport::findByPlate([$a, $b], 'EF-456-GH'));
        $this->assertSame($a, FleetReport::findByPlate([$a, $b], 'AB-123-CD'));
    }

    #[TestDox('Une flotte vide ne contient aucun véhicule')]
    public function test_flotte_vide(): void
    {
        $this->assertNull(FleetReport::findByPlate([], 'AB-123-CD'));
    }
}
