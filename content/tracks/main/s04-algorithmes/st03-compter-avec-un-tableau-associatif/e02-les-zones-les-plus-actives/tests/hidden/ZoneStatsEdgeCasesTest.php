<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ZoneStatsEdgeCasesTest extends TestCase
{
    #[TestDox('Aucun événement')]
    public function test_vide(): void
    {
        $this->assertSame([], ZoneStats::byZone([]));
    }

    #[TestDox('Ordre des chaînes : « Quai-10 » avant « Quai-2 »')]
    public function test_ordre_des_chaines(): void
    {
        $events = [['zone' => 'Quai-2', 'camera' => 'A'], ['zone' => 'Quai-10', 'camera' => 'B'], ['zone' => 'Accueil', 'camera' => 'C']];
        $this->assertSame(['Accueil', 'Quai-10', 'Quai-2'], array_keys(ZoneStats::byZone($events)));
    }

    #[TestDox('100 000 événements en moins d\'une seconde')]
    public function test_volume(): void
    {
        $events = [];
        for ($i = 0; $i < 100_000; $i++) {
            $events[] = ['zone' => 'Z-' . ($i % 40), 'camera' => 'CAM-' . ($i % 7)];
        }
        $start = hrtime(true);
        $result = ZoneStats::byZone($events);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertCount(40, $result);
        $this->assertSame(2500, $result['Z-0']);
        $this->assertLessThan(1000, $ms, sprintf('%d ms : un seul passage suffit.', $ms));
    }
}
