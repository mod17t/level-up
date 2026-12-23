<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TeamStatsTracesTest extends TestCase
{
    #[TestDox('Deuxième trace : une équipe inconnue est refusée clairement')]
    public function test_inconnue(): void
    {
        $this->expectException(InvalidArgumentException::class);
        (new TeamStats(['Lions' => [[2, 1]]]))->goalsPerMatch('Ours');
    }

    #[TestDox('Troisième trace : sans aucune équipe, pas de meilleure attaque')]
    public function test_aucune(): void
    {
        $this->assertNull((new TeamStats([]))->bestAttack());
    }

    #[TestDox('Le type de retour de bestAttack accepte null')]
    public function test_type(): void
    {
        $type = (new ReflectionMethod(TeamStats::class, 'bestAttack'))->getReturnType();
        $this->assertTrue($type !== null && $type->allowsNull());
    }

    #[TestDox('À égalité, la première équipe du tableau')]
    public function test_egalite(): void
    {
        $stats = new TeamStats(['Ours' => [[2, 0]], 'Lions' => [[1, 0], [3, 2]], 'Loups' => [[0, 3]]]);
        $this->assertSame('Ours', $stats->bestAttack());
    }

    #[TestDox('Seulement des équipes sans match : la première')]
    public function test_toutes_sans_match(): void
    {
        $this->assertSame('Ours', (new TeamStats(['Ours' => [], 'Lions' => []]))->bestAttack());
    }

    #[TestDox('La meilleure attaque n\'est pas toujours la première')]
    public function test_meilleure(): void
    {
        $stats = new TeamStats(['Ours' => [], 'Loups' => [[1, 0]], 'Lions' => [[4, 4], [2, 0]]]);
        $this->assertSame('Lions', $stats->bestAttack());
        $this->assertSame(3.0, $stats->goalsPerMatch('Lions'));
    }

    #[TestDox('Une équipe au nom numérique reste une équipe')]
    public function test_nom_numerique(): void
    {
        $stats = new TeamStats(['1789' => [[5, 0]], 'Lions' => [[1, 0]]]);
        $this->assertSame('1789', $stats->bestAttack());
        $this->assertSame(5.0, $stats->goalsPerMatch('1789'));
    }
}
