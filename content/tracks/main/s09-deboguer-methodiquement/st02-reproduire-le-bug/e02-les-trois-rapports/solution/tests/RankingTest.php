<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RankingTest extends TestCase
{
    #[TestDox('Une victoire place le vainqueur devant')]
    public function test_victoire(): void
    {
        $this->assertSame(['Lions', 'Ours'], Ranking::of([['Lions', 'Ours', 2, 0], ['Ours', 'Lions', 1, 1]]));
    }

    #[TestDox('Rapport 1 : un nul rapporte un point aux deux équipes, même à l\'extérieur')]
    public function test_nul_exterieur(): void
    {
        // Loups (extérieur) font nul, Lions perdent : les Loups doivent passer devant les Lions.
        $matches = [['Ours', 'Loups', 1, 1], ['Lions', 'Ours', 0, 0], ['Ours', 'Lions', 1, 0]];
        $this->assertSame(['Ours', 'Loups', 'Lions'], Ranking::of($matches));
    }

    #[TestDox('Rapport 2 : à égalité de points, la différence de buts passe avant les buts marqués')]
    public function test_difference(): void
    {
        // Ours : 3 points, 1-0 (+1). Loups : 3 points, 4-5 (-1), plus de buts marqués.
        $matches = [['Ours', 'Lions', 1, 0], ['Loups', 'Cerfs', 4, 3], ['Lions', 'Loups', 2, 0]];
        $ranking = Ranking::of($matches);
        $this->assertLessThan(array_search('Loups', $ranking, true), array_search('Ours', $ranking, true));
    }

    #[TestDox('Rapport 3 : à égalité parfaite, l\'ordre alphabétique')]
    public function test_alphabetique(): void
    {
        $this->assertSame(['Aigles', 'Bisons'], Ranking::of([['Bisons', 'Aigles', 2, 2]]));
    }

    #[TestDox('Rapport 4 : une équipe sans point figure au classement')]
    public function test_sans_point(): void
    {
        $this->assertSame(['Ours', 'Cerfs'], Ranking::of([['Cerfs', 'Ours', 0, 1]]));
    }
}
