<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RankingTiesTest extends TestCase
{
    #[TestDox('Égalité parfaite : ordre alphabétique')]
    public function test_alphabetique(): void
    {
        $rows = [
            ['team' => 'Dauphins', 'points' => 4, 'diff' => 2],
            ['team' => 'Castors', 'points' => 4, 'diff' => 2],
        ];
        $this->assertSame(['Castors', 'Dauphins'], array_column(Ranking::sort($rows), 'team'), 'À égalité parfaite, l’ordre alphabétique départage.');
    }

    #[TestDox('Un tournoi sans équipe')]
    public function test_vide(): void
    {
        $this->assertSame([], Ranking::sort([]), 'Un tournoi sans équipe donne un classement vide.');
    }
}
