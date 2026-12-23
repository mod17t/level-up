<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MatchResultTest extends TestCase
{
    #[TestDox('Plus de buts marqués qu’encaissés : victoire')]
    public function test_victoire(): void
    {
        $this->assertSame(Outcome::Win, MatchResult::outcome(3, 1), 'Une équipe qui marque plus qu’elle n’encaisse gagne le match.');
    }

    #[TestDox('Autant de buts marqués qu’encaissés : nul')]
    public function test_nul(): void
    {
        $this->assertSame(Outcome::Draw, MatchResult::outcome(2, 2), 'À buts égaux, le match est nul.');
    }

    #[TestDox('Barème : victoire 3, nul 1, défaite 0')]
    public function test_bareme(): void
    {
        $this->assertSame(
            [3, 1, 0],
            [MatchResult::points(Outcome::Win), MatchResult::points(Outcome::Draw), MatchResult::points(Outcome::Loss)],
            'Le barème du tournoi est 3 points pour une victoire, 1 pour un nul, 0 pour une défaite.'
        );
    }
}
