<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TankEdgeCasesTest extends TestCase
{
    private static function slow(array $deltas): int
    {
        $count = 0;
        for ($i = 0, $n = count($deltas); $i < $n; $i++) {
            $sum = 0;
            for ($j = $i; $j < $n; $j++) {
                $sum += $deltas[$j];
                if ($sum === 0) {
                    $count++;
                }
            }
        }
        return $count;
    }

    #[TestDox('Aucune minute')]
    public function test_vide(): void
    {
        $this->assertSame(0, Tank::balancedPeriods([]), 'Sans minute, aucune période.');
    }

    #[TestDox('Une période qui commence à la première minute')]
    public function test_debut(): void
    {
        $this->assertSame(1, Tank::balancedPeriods([4, -1, -3]), 'Une période peut commencer à la toute première minute.');
        $this->assertSame(1, Tank::balancedPeriods([0]), 'Une seule minute sans variation est une période équilibrée.');
    }

    #[TestDox('Des périodes qui se chevauchent')]
    public function test_chevauchement(): void
    {
        $this->assertSame(4, Tank::balancedPeriods([1, -1, 1, -1]), 'Les périodes peuvent se chevaucher et s\'emboîter.');
        $this->assertSame(1, Tank::balancedPeriods([2, -5, 3, 7]), 'Le niveau peut passer par des valeurs négatives.');
    }

    #[TestDox('Comparaison avec le calcul de toutes les périodes')]
    public function test_comparaison(): void
    {
        mt_srand(7);
        for ($k = 0; $k < 200; $k++) {
            $deltas = [];
            for ($i = 0, $n = mt_rand(0, 12); $i < $n; $i++) {
                $deltas[] = mt_rand(-3, 3);
            }
            $this->assertSame(self::slow($deltas), Tank::balancedPeriods($deltas), 'Variations : ' . json_encode($deltas));
        }
    }

    #[TestDox('200 000 minutes')]
    public function test_volume(): void
    {
        $alternance = [];
        for ($i = 0; $i < 200_000; $i++) {
            $alternance[] = $i % 2 === 0 ? 1_000_000 : -1_000_000;
        }
        $t = hrtime(true);
        $zeros = Tank::balancedPeriods(array_fill(0, 200_000, 0));
        $alt = Tank::balancedPeriods($alternance);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertSame(20_000_100_000, $zeros, 'Le résultat est faux.');
        $this->assertSame(10_000_000_000, $alt, 'Le résultat est faux.');
        $this->assertLessThan(2000, $ms, sprintf('200 000 minutes en %d ms : trop lent.', $ms));
    }
}
