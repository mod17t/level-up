<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ZoneStatsTest extends TestCase
{
    #[TestDox('Compte les détections de chaque zone, zones par ordre alphabétique')]
    public function test_exemple(): void
    {
        $events = [
            ['zone' => 'Quai', 'camera' => 'CAM-03'], ['zone' => 'Entrée', 'camera' => 'CAM-01'],
            ['zone' => 'Quai', 'camera' => 'CAM-04'], ['zone' => 'Parking', 'camera' => 'CAM-09'],
            ['zone' => 'Quai', 'camera' => 'CAM-03'],
        ];
        $this->assertSame(['Entrée' => 1, 'Parking' => 1, 'Quai' => 3], ZoneStats::byZone($events));
    }
}
