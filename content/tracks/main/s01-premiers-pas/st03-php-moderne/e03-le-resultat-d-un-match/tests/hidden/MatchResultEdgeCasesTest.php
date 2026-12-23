<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MatchResultEdgeCasesTest extends TestCase
{
    #[TestDox('0-0 est un match nul')]
    public function test_zero_zero(): void
    {
        $this->assertSame(Outcome::Draw, MatchResult::outcome(0, 0), 'Un 0-0 est aussi un match nul.');
    }

    #[TestDox('Une défaite d’un but')]
    public function test_defaite_courte(): void
    {
        $this->assertSame(Outcome::Loss, MatchResult::outcome(1, 2), 'Marquer moins de buts qu’on en encaisse, c’est perdre.');
    }

    #[TestDox('Une large victoire')]
    public function test_large_victoire(): void
    {
        $this->assertSame(3, MatchResult::points(MatchResult::outcome(9, 0)), 'Une victoire rapporte toujours 3 points, quel que soit l’écart.');
    }
}
