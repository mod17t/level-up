<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StandingsClaimsTest extends TestCase
{
    private static function game(string $id, string $home, string $away, int $hg, int $ag, ?string $forfeit = null): array
    {
        return ['id' => $id, 'home' => $home, 'away' => $away, 'homeGoals' => $hg, 'awayGoals' => $ag, 'forfeit' => $forfeit];
    }

    /** @return array<string, array<string, mixed>> */
    private static function byTeam(array $rows): array
    {
        return array_column($rows, null, 'team');
    }

    #[TestDox('Réclamation 1 : un forfait compte 3-0 pour l\'adversaire')]
    public function test_forfait(): void
    {
        $rows = self::byTeam(Standings::compute(['Aigles', 'Bisons'], [self::game('M1', 'Aigles', 'Bisons', 0, 0, 'home')]));
        $this->assertSame(['team' => 'Bisons', 'played' => 1, 'won' => 1, 'drawn' => 0, 'lost' => 0, 'for' => 3, 'against' => 0, 'points' => 3], $rows['Bisons']);
        $this->assertSame(['team' => 'Aigles', 'played' => 1, 'won' => 0, 'drawn' => 0, 'lost' => 1, 'for' => 0, 'against' => 3, 'points' => 0], $rows['Aigles']);
    }

    #[TestDox('Un forfait de l\'équipe à l\'extérieur, quels que soient les buts saisis')]
    public function test_forfait_exterieur(): void
    {
        $rows = self::byTeam(Standings::compute(['Aigles', 'Bisons'], [self::game('M1', 'Aigles', 'Bisons', 1, 4, 'away')]));
        $this->assertSame(3, $rows['Aigles']['points']);
        $this->assertSame(3, $rows['Aigles']['for']);
        $this->assertSame(3, $rows['Bisons']['against']);
        $this->assertSame(0, $rows['Bisons']['points']);
    }

    #[TestDox('Réclamation 2 : un match rejoué remplace le premier')]
    public function test_rejoue(): void
    {
        $rows = self::byTeam(Standings::compute(['Lions', 'Ours'], [
            self::game('M7', 'Ours', 'Lions', 2, 1),
            self::game('M7', 'Ours', 'Lions', 0, 2),
        ]));
        $this->assertSame(['team' => 'Lions', 'played' => 1, 'won' => 1, 'drawn' => 0, 'lost' => 0, 'for' => 2, 'against' => 0, 'points' => 3], $rows['Lions']);
        $this->assertSame(1, $rows['Ours']['played']);
    }

    #[TestDox('Un match rejoué plus tard dans la liste, après d\'autres matchs')]
    public function test_rejoue_loin(): void
    {
        $rows = self::byTeam(Standings::compute(['Lions', 'Ours', 'Cerfs'], [
            self::game('M1', 'Ours', 'Lions', 1, 0),
            self::game('M2', 'Cerfs', 'Ours', 2, 2),
            self::game('M1', 'Ours', 'Lions', 1, 1),
        ]));
        $this->assertSame(2, $rows['Ours']['points']);
        $this->assertSame(1, $rows['Lions']['points']);
        $this->assertSame(2, $rows['Ours']['played']);
    }

    #[TestDox('Deux matchs distincts entre les mêmes équipes, avec la même réception, comptent tous les deux')]
    public function test_aller_retour_meme_reception(): void
    {
        $rows = self::byTeam(Standings::compute(['Ours', 'Lions'], [
            self::game('M1', 'Ours', 'Lions', 1, 0),
            self::game('M9', 'Ours', 'Lions', 2, 0),
        ]));
        $this->assertSame(
            [2, 6],
            [$rows['Ours']['played'], $rows['Ours']['points']],
            "Un match n'est remplacé que par un match rejoué : relis ce qui, d'après l'énoncé, identifie un match."
        );
    }

    #[TestDox('Réclamation 4 : les buts de l\'équipe à l\'extérieur')]
    public function test_exterieur(): void
    {
        $rows = self::byTeam(Standings::compute(['Loups', 'Ours'], [self::game('M1', 'Ours', 'Loups', 0, 3)]));
        $this->assertSame(['team' => 'Loups', 'played' => 1, 'won' => 1, 'drawn' => 0, 'lost' => 0, 'for' => 3, 'against' => 0, 'points' => 3], $rows['Loups']);
        $this->assertSame(['team' => 'Ours', 'played' => 1, 'won' => 0, 'drawn' => 0, 'lost' => 1, 'for' => 0, 'against' => 3, 'points' => 0], $rows['Ours']);
    }

    #[TestDox('Une saison complète : le classement final')]
    public function test_saison(): void
    {
        $teams = ['Aigles', 'Bisons', 'Cerfs', 'Lions', 'Loups', 'Ours'];
        $matches = [
            self::game('M1', 'Ours', 'Loups', 1, 2),
            self::game('M2', 'Lions', 'Aigles', 2, 2),
            self::game('M3', 'Aigles', 'Bisons', 0, 0, 'home'),
            self::game('M4', 'Bisons', 'Ours', 1, 1),
            self::game('M5', 'Loups', 'Lions', 0, 1),
            self::game('M6', 'Ours', 'Lions', 3, 0),
            self::game('M6', 'Ours', 'Lions', 0, 2),
            self::game('M7', 'Aigles', 'Loups', 1, 4),
            self::game('M8', 'Lions', 'Bisons', 1, 0),
        ];
        $rows = Standings::compute($teams, $matches);
        // Lions 10 pts (+4). Loups 6 (+3). Bisons 4 (+2). Ours 1 (-3). Aigles 1 (-6). Cerfs 0.
        $this->assertSame(['Lions', 'Loups', 'Bisons', 'Ours', 'Aigles', 'Cerfs'], array_column($rows, 'team'));
        $this->assertSame([10, 6, 4, 1, 1, 0], array_column($rows, 'points'));
        $this->assertSame([4, 3, 3, 3, 3, 0], array_column($rows, 'played'));
        $this->assertSame(array_sum(array_column($rows, 'for')), array_sum(array_column($rows, 'against')));
    }

    #[TestDox('Les départages : différence, buts marqués, puis nom')]
    public function test_departages(): void
    {
        $rows = Standings::compute(['Aigles', 'Bisons', 'Cerfs', 'Daims'], [
            self::game('M1', 'Aigles', 'Bisons', 3, 0),
            self::game('M2', 'Cerfs', 'Daims', 4, 1),
            self::game('M3', 'Bisons', 'Cerfs', 1, 0),
            self::game('M4', 'Daims', 'Aigles', 1, 0),
        ]);
        // Aigles 3 pts, +2, 3 buts. Cerfs 3 pts, +2, 4 buts. Bisons 3 pts, -2, 1 but. Daims 3 pts, -2, 2 buts.
        $this->assertSame(['Cerfs', 'Aigles', 'Daims', 'Bisons'], array_column($rows, 'team'));

        $tied = Standings::compute(['Zèbres', 'Bisons'], [self::game('M1', 'Zèbres', 'Bisons', 1, 1)]);
        $this->assertSame(['Bisons', 'Zèbres'], array_column($tied, 'team'));
    }

    #[TestDox('Aucun match : toutes les équipes, par ordre alphabétique')]
    public function test_aucun_match(): void
    {
        $rows = Standings::compute(['Ours', 'Aigles', 'Lions'], []);
        $this->assertSame(['Aigles', 'Lions', 'Ours'], array_column($rows, 'team'));
        $this->assertSame([0, 0, 0], array_column($rows, 'played'));
    }

    #[TestDox('Les matchs invalides sont refusés, avec l\'id du match')]
    public function test_invalides(): void
    {
        $cases = [
            self::game('M41', 'Ours', 'Pumas', 1, 0),
            self::game('M42', 'Ours', 'Ours', 1, 0),
            self::game('M43', 'Ours', 'Lions', -1, 0),
            self::game('M44', 'Ours', 'Lions', 0, -2),
        ];
        foreach ($cases as $match) {
            try {
                Standings::compute(['Ours', 'Lions'], [$match]);
                $this->fail("exception attendue pour {$match['id']}");
            } catch (InvalidArgumentException $e) {
                $this->assertStringContainsString($match['id'], $e->getMessage());
            }
        }
    }

    #[TestDox('Le format de chaque ligne')]
    public function test_format(): void
    {
        $rows = Standings::compute(['Ours'], []);
        $this->assertTrue(array_is_list($rows));
        $this->assertSame(['team', 'played', 'won', 'drawn', 'lost', 'for', 'against', 'points'], array_keys($rows[0]));
    }
}
