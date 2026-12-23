<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RankingTest extends TestCase
{
    private static function teams(array $rows): array
    {
        return array_column($rows, 'team');
    }

    #[TestDox('Les points décroissants d’abord')]
    public function test_points(): void
    {
        $rows = [
            ['team' => 'Albatros', 'points' => 3, 'diff' => 1],
            ['team' => 'Bisons', 'points' => 7, 'diff' => 4],
            ['team' => 'Castors', 'points' => 5, 'diff' => 0],
        ];
        $this->assertSame(['Bisons', 'Castors', 'Albatros'], self::teams(Ranking::sort($rows)), 'Le classement suit les points, du plus grand au plus petit.');
    }

    #[TestDox('À égalité de points, la meilleure différence de buts')]
    public function test_difference(): void
    {
        $rows = [
            ['team' => 'Albatros', 'points' => 6, 'diff' => 1],
            ['team' => 'Bisons', 'points' => 6, 'diff' => 5],
        ];
        $this->assertSame(['Bisons', 'Albatros'], self::teams(Ranking::sort($rows)), 'À points égaux, la plus grande différence de buts passe devant.');
    }
}
