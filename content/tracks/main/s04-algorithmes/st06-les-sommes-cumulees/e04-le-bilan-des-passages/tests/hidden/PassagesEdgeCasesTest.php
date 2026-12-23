<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PassagesEdgeCasesTest extends TestCase
{
    #[TestDox('Une plage qui commence à la première minute')]
    public function test_depuis_le_debut(): void
    {
        $this->assertSame(1, Passages::countRanges([3, 4], 7));
        $this->assertSame(1, Passages::countRanges([5], 5));
        $this->assertSame(0, Passages::countRanges([5], 4));
    }

    #[TestDox('Bilans négatifs et k négatif')]
    public function test_negatifs(): void
    {
        $this->assertSame(2, Passages::countRanges([-2, 1, -1, 4], -2));
        $this->assertSame(4, Passages::countRanges([1, -1, 1, -1], 0));
    }

    #[TestDox('Comparaison avec un comptage direct, sur des journées tirées au hasard')]
    public function test_aleatoire(): void
    {
        mt_srand(52);
        for ($round = 0; $round < 200; $round++) {
            $net = [];
            for ($i = 0, $n = mt_rand(0, 25); $i < $n; $i++) {
                $net[] = mt_rand(-3, 3);
            }
            $k = mt_rand(-4, 4);
            $expected = 0;
            for ($a = 0; $a < $n; $a++) {
                $sum = 0;
                for ($b = $a; $b < $n; $b++) {
                    $sum += $net[$b];
                    if ($sum === $k) {
                        $expected++;
                    }
                }
            }
            $this->assertSame($expected, Passages::countRanges($net, $k), json_encode([$net, $k]));
        }
    }

    #[TestDox('100 000 minutes en une ou deux secondes')]
    public function test_volume(): void
    {
        mt_srand(53);
        $net = [];
        for ($i = 0; $i < 100_000; $i++) {
            $net[] = mt_rand(-1, 1);
        }
        $start = hrtime(true);
        $count = Passages::countRanges($net, 3);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertGreaterThan(100_000, $count);
        $this->assertLessThan(2500, $ms, sprintf('%d ms : comparer toutes les paires de minutes coûte O(n²).', $ms));
    }
}
