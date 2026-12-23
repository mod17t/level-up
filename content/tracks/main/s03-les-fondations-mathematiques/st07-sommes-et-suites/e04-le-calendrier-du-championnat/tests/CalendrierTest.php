<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CalendrierTest extends TestCase
{
    #[TestDox('Championnat de 20 équipes, simple puis aller-retour')]
    public function test_championnat(): void
    {
        $this->assertSame(190, Calendrier::matchsChampionnat(20, false), 'Chaque paire d’équipes se rencontre une fois.');
        $this->assertSame(380, Calendrier::matchsChampionnat(20, true), 'En aller-retour, chaque paire se rencontre deux fois.');
    }

    #[TestDox('Élimination directe de 64 équipes')]
    public function test_elimination(): void
    {
        $this->assertSame(63, Calendrier::matchsElimination(64), '32 + 16 + 8 + 4 + 2 + 1 matchs.');
    }

    #[TestDox('Primes de quatre victoires')]
    public function test_primes(): void
    {
        $this->assertSame(3800, Calendrier::primesCumulees(500, 300, 4), '500 + 800 + 1100 + 1400.');
    }
}
