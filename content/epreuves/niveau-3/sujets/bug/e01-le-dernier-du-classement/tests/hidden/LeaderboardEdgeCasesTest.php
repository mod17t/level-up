<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class LeaderboardEdgeCasesTest extends TestCase
{
    #[TestDox('Le rapport : Inès, Malik et Zoé')]
    public function test_rapport(): void
    {
        $this->assertSame(['Inès : 45 pts', 'Malik : 35 pts', 'Zoé : 30 pts'], Leaderboard::export([
            ['name' => 'Inès', 'points' => 40, 'bonus' => 5],
            ['name' => 'Malik', 'points' => 35, 'bonus' => 0],
            ['name' => 'Zoé', 'points' => 20, 'bonus' => 10],
        ]));
    }

    #[TestDox('Deux joueurs')]
    public function test_deux(): void
    {
        $this->assertSame(['Bo : 12 pts', 'Al : 3 pts'], Leaderboard::export([
            ['name' => 'Al', 'points' => 3, 'bonus' => 0],
            ['name' => 'Bo', 'points' => 10, 'bonus' => 2],
        ]));
    }

    #[TestDox('Aucun joueur')]
    public function test_vide(): void
    {
        $this->assertSame([], Leaderboard::export([]));
    }

    #[TestDox('Égalités et noms à nettoyer')]
    public function test_egalites(): void
    {
        $this->assertSame(['Anna : 20 pts', 'Basile : 20 pts', 'Chloé : 20 pts', 'Dan : 5 pts'], Leaderboard::export([
            ['name' => '  chloé', 'points' => 15, 'bonus' => 5],
            ['name' => 'Dan', 'points' => 5, 'bonus' => 0],
            ['name' => 'basile ', 'points' => 20, 'bonus' => 0],
            ['name' => 'Anna', 'points' => 10, 'bonus' => 10],
        ]));
    }

    #[TestDox('Le podium')]
    public function test_top(): void
    {
        $players = [];
        foreach (['Paul', 'Lina', 'Omar', 'Jade', 'Hugo'] as $i => $name) {
            $players[] = ['name' => $name, 'points' => 10 * $i, 'bonus' => 1];
        }
        $this->assertSame(['Hugo : 41 pts', 'Jade : 31 pts', 'Omar : 21 pts'], Leaderboard::top($players, 3));
        $this->assertCount(5, Leaderboard::top($players, 10));
    }
}
