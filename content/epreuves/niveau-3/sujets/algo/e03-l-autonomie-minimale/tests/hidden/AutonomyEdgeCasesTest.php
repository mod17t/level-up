<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AutonomyEdgeCasesTest extends TestCase
{
    #[TestDox('Une seule étape')]
    public function test_une_etape(): void
    {
        $this->assertSame(35, Autonomy::minimum([35], 3));
    }

    #[TestDox('Plus de recharges que d’étapes')]
    public function test_beaucoup_de_recharges(): void
    {
        $this->assertSame(90, Autonomy::minimum([10, 90, 20, 5], 10), 'La plus longue étape reste à faire d’une traite.');
    }

    #[TestDox('La plus longue étape n’est pas toujours la réponse')]
    public function test_milieu(): void
    {
        $this->assertSame(18, Autonomy::minimum([7, 2, 5, 10, 8], 1));
        $this->assertSame(18, Autonomy::minimum([1, 4, 4, 1, 4, 4, 1, 4, 4, 1, 4, 4], 1));
    }

    #[TestDox('Comparaison avec la recherche exhaustive')]
    public function test_exhaustif(): void
    {
        $seed = 3;
        for ($round = 0; $round < 40; $round++) {
            $legs = [];
            $n = 1 + $round % 8;
            for ($i = 0; $i < $n; $i++) {
                $seed = ($seed * 1103515245 + 12345) % 2147483648;
                $legs[] = 1 + $seed % 20;
            }
            $charges = $round % 4;
            $this->assertSame(self::bruteForce($legs, $charges), Autonomy::minimum($legs, $charges), 'Étapes ' . json_encode($legs) . ", $charges recharge(s).");
        }
    }

    /** Toutes les façons de placer les recharges entre les étapes. */
    private static function bruteForce(array $legs, int $charges): int
    {
        $gaps = count($legs) - 1;
        $best = PHP_INT_MAX;
        for ($mask = 0; $mask < (1 << $gaps); $mask++) {
            if (substr_count(decbin($mask), '1') > $charges) {
                continue;
            }
            $worst = 0;
            $run = 0;
            foreach ($legs as $i => $leg) {
                $run += $leg;
                if ($i === $gaps || ($mask >> $i) & 1) {
                    $worst = max($worst, $run);
                    $run = 0;
                }
            }
            $best = min($best, $worst);
        }

        return $best;
    }

    #[TestDox('100 000 étapes, de longues distances')]
    public function test_volume(): void
    {
        $legs = array_fill(0, 100_000, 1_000_000);
        $t = hrtime(true);
        $result = Autonomy::minimum($legs, 999);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertSame(100_000_000, $result, '100 000 étapes de 1 000 000 km en 1 000 tronçons : 100 étapes par tronçon.');
        $this->assertLessThan(3000, $ms, sprintf('100 000 étapes en %d ms : trop lent.', $ms));
    }
}
