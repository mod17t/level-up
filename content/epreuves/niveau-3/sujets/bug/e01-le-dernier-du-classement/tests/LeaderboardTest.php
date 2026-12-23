<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class LeaderboardTest extends TestCase
{
    #[TestDox('Un seul joueur')]
    public function test_un_joueur(): void
    {
        $this->assertSame(['Inès : 45 pts'], Leaderboard::export([['name' => ' inès ', 'points' => 40, 'bonus' => 5]]));
    }
}
