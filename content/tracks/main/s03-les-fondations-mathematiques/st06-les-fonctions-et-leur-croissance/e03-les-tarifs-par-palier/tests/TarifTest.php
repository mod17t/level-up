<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TarifTest extends TestCase
{
    #[TestDox('Prix dans chaque palier')]
    public function test_prix(): void
    {
        $this->assertSame(5000, Tarif::prix(10), 'Dix joueurs à 5 € : 50 €.');
        $this->assertSame(5400, Tarif::prix(11), 'Le onzième joueur est compté à 4 €.');
        $this->assertSame(24000, Tarif::prix(60), '210 €, plus dix joueurs à 3 €.');
    }

    #[TestDox('Budget de 80 € : 17 joueurs')]
    public function test_joueurs_max(): void
    {
        $this->assertSame(17, Tarif::joueursMax(8000), '17 joueurs coûtent 78 €, 18 en coûtent 82.');
    }
}
