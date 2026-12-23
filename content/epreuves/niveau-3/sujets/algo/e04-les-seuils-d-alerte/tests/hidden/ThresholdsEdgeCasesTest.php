<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ThresholdsEdgeCasesTest extends TestCase
{
    private static function slow(array $readings, array $thresholds): array
    {
        $out = [];
        foreach ($thresholds as $s) {
            $above = array_filter($readings, fn (int $r): bool => $r >= $s);
            $out[] = [count($above), array_sum($above)];
        }
        return $out;
    }

    #[TestDox('Sans relevé, ou sans seuil')]
    public function test_vides(): void
    {
        $this->assertSame([[0, 0], [0, 0]], Thresholds::preview([], [5, -5]), 'Sans relevé, aucune alerte.');
        $this->assertSame([], Thresholds::preview([1, 2, 3], []), 'Sans seuil, aucun résultat.');
    }

    #[TestDox('Un relevé égal au seuil déclenche l\'alerte')]
    public function test_egalite(): void
    {
        $this->assertSame([[2, 40]], Thresholds::preview([20, 20, 19], [20]), 'Un relevé égal au seuil compte.');
    }

    #[TestDox('Des relevés négatifs et des doublons')]
    public function test_negatifs(): void
    {
        $this->assertSame([[5, -15], [2, -2], [0, 0]], Thresholds::preview([-1, -5, -1, -5, -3], [-10, -1, 0]), 'Les relevés peuvent être négatifs.');
    }

    #[TestDox('Les résultats suivent l\'ordre des seuils')]
    public function test_ordre(): void
    {
        $this->assertSame([[1, 9], [3, 15], [2, 13]], Thresholds::preview([2, 9, 4], [5, 1, 3]), 'Un résultat par seuil, dans l\'ordre où les seuils sont donnés.');
    }

    #[TestDox('Comparaison avec un calcul seuil par seuil')]
    public function test_comparaison(): void
    {
        mt_srand(5);
        for ($k = 0; $k < 200; $k++) {
            $readings = [];
            for ($i = 0, $n = mt_rand(0, 12); $i < $n; $i++) {
                $readings[] = mt_rand(-10, 10);
            }
            $thresholds = [];
            for ($i = 0, $q = mt_rand(0, 6); $i < $q; $i++) {
                $thresholds[] = mt_rand(-12, 12);
            }
            $this->assertSame(self::slow($readings, $thresholds), Thresholds::preview($readings, $thresholds), sprintf('relevés %s, seuils %s', json_encode($readings), json_encode($thresholds)));
        }
    }

    #[TestDox('100 000 relevés et 100 000 seuils')]
    public function test_volume(): void
    {
        $readings = [];
        $thresholds = [];
        for ($i = 0; $i < 100_000; $i++) {
            $readings[] = ($i * 7_919) % 100_000;
            $thresholds[] = 100_000 - $i;
        }
        $t = hrtime(true);
        $result = Thresholds::preview($readings, $thresholds);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertSame([0, 0], $result[0], 'Le résultat est faux.');
        $this->assertSame([1, 99_999], $result[1], 'Le résultat est faux.');
        $this->assertSame([99_999, 4_999_950_000], $result[99_999], 'Le résultat est faux.');
        $this->assertSame([50_000, 3_749_975_000], $result[50_000], 'Le résultat est faux.');
        $this->assertLessThan(2000, $ms, sprintf('100 000 seuils en %d ms : trop lent.', $ms));
    }
}
