<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ObjectifTest extends TestCase
{
    #[TestDox('De 14 à 25 points : 4 victoires, s’il reste assez de matchs')]
    public function test_victoires(): void
    {
        $this->assertSame(4, Objectif::victoiresNecessaires(14, 25, 10), 'Trois victoires mènent à 23 points, quatre à 26.');
        $this->assertNull(Objectif::victoiresNecessaires(14, 25, 3), 'Trois matchs ne suffisent pas pour quatre victoires.');
    }

    #[TestDox('Le score du dernier match pour une moyenne de 13')]
    public function test_dernier_match(): void
    {
        $this->assertSame(16, Objectif::scoreDernierMatch([12, 9, 15], 13), '(12 + 9 + 15 + 16) / 4 = 13.');
    }
}
