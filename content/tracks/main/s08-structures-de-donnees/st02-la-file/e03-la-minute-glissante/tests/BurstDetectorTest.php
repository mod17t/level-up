<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BurstDetectorTest extends TestCase
{
    #[TestDox('Plus de 3 événements en 60 secondes : alerte')]
    public function test_alerte(): void
    {
        $d = new BurstDetector(60, 3);
        $this->assertFalse($d->record(100));
        $this->assertFalse($d->record(110));
        $this->assertFalse($d->record(120));
        $this->assertTrue($d->record(130));
        $this->assertSame(4, $d->inWindow());
    }

    #[TestDox('Les événements sortis de la fenêtre ne comptent plus')]
    public function test_sortie(): void
    {
        $d = new BurstDetector(60, 3);
        foreach ([0, 10, 20] as $t) {
            $d->record($t);
        }
        $this->assertFalse($d->record(70));
        $this->assertSame(2, $d->inWindow());
    }
}
