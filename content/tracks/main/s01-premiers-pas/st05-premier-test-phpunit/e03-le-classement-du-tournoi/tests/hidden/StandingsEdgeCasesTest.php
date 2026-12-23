<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StandingsEdgeCasesTest extends TestCase
{
    private static function match(string $home, int $homeGoals, int $awayGoals, string $away): array
    {
        return ['home' => $home, 'away' => $away, 'homeGoals' => $homeGoals, 'awayGoals' => $awayGoals];
    }

    #[TestDox('Une équipe qui n’a pas encore joué apparaît')]
    public function test_sans_match(): void
    {
        $rows = Standings::compute(['Albatros', 'Bisons', 'Dauphins'], [self::match('Albatros', 1, 0, 'Bisons')]);
        $this->assertContains(
            ['team' => 'Dauphins', 'played' => 0, 'points' => 0, 'diff' => 0],
            $rows,
            'Toutes les équipes inscrites apparaissent, même sans match joué.'
        );
    }

    #[TestDox('À égalité de points : différence de buts, puis nom')]
    public function test_departage(): void
    {
        $rows = Standings::compute(['Dauphins', 'Castors', 'Bisons', 'Albatros'], [
            self::match('Albatros', 4, 0, 'Bisons'),
            self::match('Castors', 1, 0, 'Dauphins'),
            self::match('Dauphins', 1, 0, 'Bisons'),
            self::match('Castors', 0, 1, 'Albatros'),
        ]);
        $this->assertSame(['Albatros', 'Castors', 'Dauphins', 'Bisons'], array_column($rows, 'team'), 'À points égaux, la différence de buts départage, puis le nom.');
    }

    #[TestDox('À égalité de points, la meilleure différence de buts passe devant')]
    public function test_difference_de_buts(): void
    {
        $rows = Standings::compute(['Albatros', 'Bisons', 'Castors'], [
            self::match('Bisons', 3, 0, 'Castors'),
            self::match('Albatros', 1, 0, 'Castors'),
        ]);
        $this->assertSame(['Bisons', 'Albatros', 'Castors'], array_column($rows, 'team'), 'À points égaux, la plus grande différence de buts passe devant, avant l’ordre alphabétique.');
    }

    #[TestDox('Égalité parfaite : ordre alphabétique')]
    public function test_alphabetique(): void
    {
        $rows = Standings::compute(['Dauphins', 'Castors'], [self::match('Dauphins', 2, 2, 'Castors')]);
        $this->assertSame(['Castors', 'Dauphins'], array_column($rows, 'team'), 'À égalité parfaite, l’ordre alphabétique départage.');
    }

    #[TestDox('Un tournoi sans équipe')]
    public function test_vide(): void
    {
        $this->assertSame([], Standings::compute([], []), 'Sans équipe inscrite, le classement est vide.');
    }

    #[TestDox('Le résultat est une liste (clés 0, 1, 2…)')]
    public function test_liste(): void
    {
        $rows = Standings::compute(['Bisons', 'Albatros'], []);
        $this->assertTrue(array_is_list($rows), 'Le classement est une liste : ses clés sont 0, 1, 2…, pas les noms des équipes.');
    }
}
