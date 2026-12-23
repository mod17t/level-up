<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class EloTableInvariantTest extends TestCase
{
    #[TestDox('Trois équipes, quatre matchs : les cotes attendues')]
    public function test_valeurs(): void
    {
        $table = new EloTable();
        $table->play('A', 'B', 1.0);
        $table->play('A', 'C', 1.0);
        $table->play('C', 'A', 1.0);
        $table->play('B', 'C', 0.5);
        $this->assertEqualsWithDelta(1513.1337, $table->rating('A'), 1e-3);
        $this->assertEqualsWithDelta(1484.8680, $table->rating('B'), 1e-3);
        $this->assertEqualsWithDelta(1501.9983, $table->rating('C'), 1e-3);
    }

    #[TestDox('Un favori qui gagne prend moins de 16 points, un outsider qui gagne en prend plus')]
    public function test_favori(): void
    {
        $table = new EloTable();
        $table->play('Ours', 'Loups', 1.0);   // Ours 1516, Loups 1484
        $table->play('Ours', 'Lions', 1.0);   // Ours favori contre une équipe à 1500
        $favourite = $table->rating('Ours') - 1516.0;
        $this->assertGreaterThan(0, $favourite);
        $this->assertLessThan(16, $favourite);

        $table->play('Loups', 'Cerfs', 0.0);  // Loups (1484) perdent contre une équipe à 1500
        $this->assertGreaterThan(1500.0, $table->rating('Cerfs'));
        $this->assertLessThan(1516.0, $table->rating('Cerfs'));
        $this->assertLessThan(1484.0, $table->rating('Loups'));
        $this->assertGreaterThan(1468.0, $table->rating('Loups'));
    }

    #[TestDox('Un nul entre deux équipes de même cote ne change rien')]
    public function test_nul(): void
    {
        $table = new EloTable();
        $table->play('Ours', 'Loups', 0.5);
        $this->assertEqualsWithDelta(1500.0, $table->rating('Ours'), 1e-9);
        $this->assertEqualsWithDelta(1500.0, $table->rating('Loups'), 1e-9);
    }

    #[TestDox('Un nul entre un favori et un outsider fait gagner des points à l\'outsider')]
    public function test_nul_outsider(): void
    {
        $table = new EloTable();
        $table->play('Ours', 'Loups', 1.0);
        $table->play('Ours', 'Loups', 0.5);
        $this->assertLessThan(1516.0, $table->rating('Ours'));
        $this->assertGreaterThan(1484.0, $table->rating('Loups'));
    }

    #[TestDox('La somme des cotes reste constante sur une saison de 200 matchs')]
    public function test_invariant(): void
    {
        $teams = ['Aigles', 'Bisons', 'Cerfs', 'Lions', 'Loups', 'Ours'];
        $table = new EloTable();
        $seed = 7;
        $worst = 0.0;
        for ($i = 0; $i < 200; $i++) {
            $seed = ($seed * 1103515245 + 12345) % 2147483648;
            $home = $teams[$seed % 6];
            $away = $teams[($seed >> 8) % 6];
            if ($home === $away) {
                continue;
            }
            $table->play($home, $away, [0.0, 0.5, 1.0][($seed >> 16) % 3]);
            $all = $table->ratings();
            $worst = max($worst, abs(array_sum($all) - 1500 * count($all)));
        }
        $this->assertLessThan(1e-6, $worst);
    }

    #[TestDox('Le classement : de la meilleure cote à la moins bonne, puis par nom')]
    public function test_classement(): void
    {
        $table = new EloTable();
        $table->play('Ours', 'Loups', 1.0);
        $table->play('Cerfs', 'Aigles', 0.5);
        $this->assertSame(['Ours', 'Aigles', 'Cerfs', 'Loups'], array_keys($table->ratings()));
    }
}
