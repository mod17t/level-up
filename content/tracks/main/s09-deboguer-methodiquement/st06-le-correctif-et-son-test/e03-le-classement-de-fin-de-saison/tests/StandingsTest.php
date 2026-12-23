<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StandingsTest extends TestCase
{
    public static function game(string $id, string $home, string $away, int $hg, int $ag, ?string $forfeit = null): array
    {
        return ['id' => $id, 'home' => $home, 'away' => $away, 'homeGoals' => $hg, 'awayGoals' => $ag, 'forfeit' => $forfeit];
    }

    #[TestDox('Une victoire à domicile')]
    public function test_victoire(): void
    {
        $rows = Standings::compute(['Ours', 'Lions'], [self::game('M1', 'Ours', 'Lions', 2, 0)]);
        $this->assertSame(
            ['team' => 'Ours', 'played' => 1, 'won' => 1, 'drawn' => 0, 'lost' => 0, 'for' => 2, 'against' => 0, 'points' => 3],
            $rows[0],
        );
        $this->assertSame('Lions', $rows[1]['team']);
    }

    #[TestDox('Réclamation 3 : une équipe sans match apparaît, avec zéro partout')]
    public function test_sans_match(): void
    {
        $rows = Standings::compute(['Ours', 'Lions', 'Cerfs'], [self::game('M1', 'Ours', 'Lions', 1, 1)]);
        $this->assertSame(['Lions', 'Ours', 'Cerfs'], array_column($rows, 'team'));
        $this->assertSame([1, 1, 0], array_column($rows, 'points'));
    }
}
