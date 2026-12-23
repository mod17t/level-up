<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StatistiquesTest extends TestCase
{
    #[TestDox('18/24 se simplifie en 3/4')]
    public function test_simplifier(): void
    {
        $this->assertSame([3, 4], Statistiques::simplifier(18, 24), 'Le PGCD de 18 et 24 est 6.');
    }

    #[TestDox('2 victoires sur 3 matchs : 66,7 %')]
    public function test_pourcentage(): void
    {
        $this->assertSame(66.7, Statistiques::pourcentage(2, 3), '2 / 3 × 100 = 66,666…, arrondi à 66,7.');
    }

    #[TestDox('10 en poule (poids 1), 16 en finale (poids 2) : 14')]
    public function test_moyenne(): void
    {
        $this->assertSame(14.0, Statistiques::moyennePonderee([10, 16], [1, 2]), '(10 × 1 + 16 × 2) / 3 = 14.');
    }
}
