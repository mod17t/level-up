<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class EliminationTest extends TestCase
{
    #[TestDox('50 équipes : 14 exemptées')]
    public function test_exempts(): void
    {
        $this->assertSame(14, Elimination::exempts(50), 'Le tableau compte 64 places pour 50 équipes.');
    }

    #[TestDox('50 équipes : 50, puis 32, puis 2 en finale')]
    public function test_en_lice(): void
    {
        $this->assertSame(50, Elimination::enLice(50, 1), 'Toutes les équipes sont en lice au premier tour.');
        $this->assertSame(32, Elimination::enLice(50, 2), '18 gagnants et 14 exemptés au deuxième tour.');
        $this->assertSame(2, Elimination::enLice(50, 6), 'Deux équipes jouent la finale.');
    }
}
