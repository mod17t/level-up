<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StandingsTest extends TestCase
{
    private static function match(string $home, int $homeGoals, int $awayGoals, string $away): array
    {
        return ['home' => $home, 'away' => $away, 'homeGoals' => $homeGoals, 'awayGoals' => $awayGoals];
    }

    #[TestDox('Points, matchs joués et différence de buts de chaque équipe')]
    public function test_lignes(): void
    {
        $rows = Standings::compute(['Albatros', 'Bisons'], [self::match('Albatros', 2, 0, 'Bisons')]);
        $this->assertSame(
            [
                ['team' => 'Albatros', 'played' => 1, 'points' => 3, 'diff' => 2],
                ['team' => 'Bisons', 'played' => 1, 'points' => 0, 'diff' => -2],
            ],
            $rows,
            'Chaque ligne donne l’équipe, ses matchs joués, ses points et sa différence de buts.'
        );
    }

    #[TestDox('Classement par points décroissants')]
    public function test_ordre(): void
    {
        $rows = Standings::compute(['Albatros', 'Bisons', 'Castors'], [
            self::match('Albatros', 1, 1, 'Bisons'),
            self::match('Castors', 3, 1, 'Albatros'),
            self::match('Bisons', 0, 2, 'Castors'),
        ]);
        $this->assertSame(['Castors', 'Albatros', 'Bisons'], array_column($rows, 'team'), 'Les équipes sont classées par points, du plus grand au plus petit.');
    }
}
