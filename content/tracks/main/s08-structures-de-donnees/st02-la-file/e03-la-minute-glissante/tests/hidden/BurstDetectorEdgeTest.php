<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BurstDetectorEdgeTest extends TestCase
{
    #[TestDox('Bornes de la fenêtre : t - 59 est dedans, t - 60 est dehors')]
    public function test_bornes(): void
    {
        $d = new BurstDetector(60, 10);
        $d->record(0);
        $d->record(1);
        $d->record(60);
        $this->assertSame(2, $d->inWindow());
        $d->record(61);
        $this->assertSame(2, $d->inWindow());
    }

    #[TestDox('Horodatages égaux autorisés et comptés')]
    public function test_egaux(): void
    {
        $d = new BurstDetector(1, 2);
        $this->assertFalse($d->record(5));
        $this->assertFalse($d->record(5));
        $this->assertTrue($d->record(5));
        $this->assertFalse($d->record(6));
        $this->assertSame(1, $d->inWindow());
    }

    #[TestDox('Un horodatage dans le passé est refusé')]
    public function test_passe(): void
    {
        $d = new BurstDetector(60, 3);
        $d->record(100);
        $this->expectException(InvalidArgumentException::class);
        $d->record(99);
    }

    #[TestDox('Fenêtre ou seuil invalides refusés')]
    public function test_parametres(): void
    {
        foreach ([[0, 3], [60, 0], [-5, 1]] as [$w, $t]) {
            try {
                new BurstDetector($w, $t);
                $this->fail("($w, $t) aurait dû être refusé");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    #[TestDox('Avant tout événement, la fenêtre est vide')]
    public function test_vide(): void
    {
        $this->assertSame(0, (new BurstDetector(60, 3))->inWindow());
    }

    #[TestDox('300 000 événements dans une même grande fenêtre, en moins d\'une seconde')]
    public function test_volume(): void
    {
        $d = new BurstDetector(100_000, 250_000);
        $start = microtime(true);
        $alerts = 0;
        for ($i = 0; $i < 300_000; $i++) {
            if ($d->record(intdiv($i, 2))) {
                $alerts++;
            }
        }
        $this->assertSame(200_000, $d->inWindow());
        $this->assertSame(0, $alerts);
        $this->assertLessThan(1.0, microtime(true) - $start);
    }

    #[TestDox('Un trou de plusieurs heures vide la fenêtre d\'un coup')]
    public function test_trou(): void
    {
        $d = new BurstDetector(60, 5);
        for ($i = 0; $i < 1000; $i++) {
            $d->record(1000 + intdiv($i, 100));
        }
        $this->assertFalse($d->record(20_000));
        $this->assertSame(1, $d->inWindow());
    }
}
