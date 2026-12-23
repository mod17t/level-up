<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TeamStatsTest extends TestCase
{
    #[TestDox('La moyenne de buts d\'une équipe')]
    public function test_moyenne(): void
    {
        $stats = new TeamStats(['Lions' => [[3, 1], [1, 1]]]);
        $this->assertSame(2.0, $stats->goalsPerMatch('Lions'));
    }

    #[TestDox('Première trace : une équipe sans match ne fait plus planter le rapport')]
    public function test_sans_match(): void
    {
        $stats = new TeamStats(['Lions' => [[2, 1]], 'Ours' => []]);
        $this->assertSame(0.0, $stats->goalsPerMatch('Ours'));
        $this->assertSame('Lions', $stats->bestAttack());
    }
}
