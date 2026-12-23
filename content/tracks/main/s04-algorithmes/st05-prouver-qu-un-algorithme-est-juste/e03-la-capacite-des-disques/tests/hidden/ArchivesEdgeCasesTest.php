<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ArchivesEdgeCasesTest extends TestCase
{
    #[TestDox('Aucun disque : refusé')]
    public function test_aucun_disque(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Archives::minCapacity([100], 0);
    }

    #[TestDox('Plus de disques que de segments : le plus gros segment')]
    public function test_plus_de_disques(): void
    {
        $this->assertSame(700, Archives::minCapacity([200, 700, 100], 10));
        $this->assertSame(42, Archives::minCapacity([42], 1));
    }

    #[TestDox("L'ordre des segments compte")]
    public function test_ordre(): void
    {
        // Sans l'ordre, [500, 400] et [400, 500] tiendraient en 900 ; dans l'ordre, il faut 1000.
        $this->assertSame(1000, Archives::minCapacity([500, 500, 400, 400], 2));
        $this->assertSame(10, Archives::minCapacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 9));
    }

    #[TestDox('Juste la bonne capacité : une de moins ne suffit pas')]
    public function test_capacite_exacte(): void
    {
        $this->assertSame(14, Archives::minCapacity([7, 2, 5, 10, 8], 3));
        $this->assertSame(18, Archives::minCapacity([7, 2, 5, 10, 8], 2));
    }

    #[TestDox('Comparaison avec un calcul exhaustif, sur des journées tirées au hasard')]
    public function test_aleatoire(): void
    {
        mt_srand(4545);
        for ($round = 0; $round < 200; $round++) {
            $n = mt_rand(1, 7);
            $sizes = [];
            for ($i = 0; $i < $n; $i++) {
                $sizes[] = mt_rand(1, 30);
            }
            $disks = mt_rand(1, $n + 1);
            $this->assertSame(self::bruteForce($sizes, $disks), Archives::minCapacity($sizes, $disks), json_encode([$sizes, $disks]));
        }
    }

    #[TestDox('100 000 segments jusqu\'à 1 Go, sur 40 disques, en quelques secondes')]
    public function test_volume(): void
    {
        mt_srand(45);
        $sizes = [];
        for ($i = 0; $i < 100_000; $i++) {
            $sizes[] = mt_rand(1, 1_000);
        }
        $start = hrtime(true);
        $result = Archives::minCapacity($sizes, 40);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertTrue(self::disksNeeded($sizes, $result) <= 40, "$result Mo ne suffit pas pour 40 disques.");
        $this->assertTrue(self::disksNeeded($sizes, $result - 1) > 40, ($result - 1) . ' Mo suffisait déjà : ce n\'est pas la plus petite capacité.');
        $this->assertLessThan(4000, $ms, sprintf('%d ms : essayer les capacités une à une coûte bien trop cher.', $ms));
    }

    /** Nombre de disques utilisés en remplissant chacun au maximum, dans l'ordre. */
    private static function disksNeeded(array $sizes, int $capacity): int
    {
        $used = 1;
        $load = 0;
        foreach ($sizes as $size) {
            if ($size > $capacity) {
                return PHP_INT_MAX;
            }
            if ($load + $size > $capacity) {
                $used++;
                $load = 0;
            }
            $load += $size;
        }
        return $used;
    }

    /** Toutes les découpes en au plus $disks morceaux consécutifs : la plus petite charge maximale. */
    private static function bruteForce(array $sizes, int $disks): int
    {
        $n = count($sizes);
        $best = PHP_INT_MAX;
        // Chaque masque choisit où couper entre deux segments.
        for ($mask = 0; $mask < (1 << ($n - 1)); $mask++) {
            if (substr_count(decbin($mask), '1') + 1 > $disks) {
                continue;
            }
            $load = 0;
            $max = 0;
            for ($i = 0; $i < $n; $i++) {
                $load += $sizes[$i];
                if ($i === $n - 1 || ($mask >> $i) & 1) {
                    $max = max($max, $load);
                    $load = 0;
                }
            }
            $best = min($best, $max);
        }
        return $best;
    }
}
