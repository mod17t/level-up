<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class EloTableTest extends TestCase
{
    #[TestDox('Une équipe qui n\'a jamais joué est à 1500')]
    public function test_depart(): void
    {
        $this->assertSame(1500.0, (new EloTable())->rating('Ours'));
    }

    #[TestDox('Entre deux équipes à 1500, le vainqueur gagne 16 points et le perdant en perd 16')]
    public function test_premier_match(): void
    {
        $table = new EloTable();
        $table->play('Ours', 'Loups', 1.0);
        $this->assertEqualsWithDelta(1516.0, $table->rating('Ours'), 1e-9);
        $this->assertEqualsWithDelta(1484.0, $table->rating('Loups'), 1e-9);
    }
}
