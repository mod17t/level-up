<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FleetReportTest extends TestCase
{
    #[TestDox('Le nom du conducteur attribué')]
    public function test_conducteur(): void
    {
        $this->assertSame('Inès', FleetReport::driverName(new Vehicle('AB-123-CD', new Driver('Inès'), [1200])));
    }

    #[TestDox('Le dernier relevé du compteur')]
    public function test_dernier_releve(): void
    {
        $this->assertSame(15400, FleetReport::lastReading(new Vehicle('AB-123-CD', null, [9800, 12100, 15400])));
    }

    #[TestDox('Un véhicule sans conducteur est « non attribué »')]
    public function test_sans_conducteur(): void
    {
        $this->assertSame('non attribué', FleetReport::driverName(new Vehicle('EF-456-GH', null, [])));
    }
}
