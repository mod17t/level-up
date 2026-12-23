<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TopCamerasStreamTest extends TestCase
{
    #[TestDox('Moins de caméras que k : toutes, triées')]
    public function test_moins_que_k(): void
    {
        $this->assertSame(['b', 'a'], TopCameras::top(['a' => 1, 'b' => 2], 10));
    }

    #[TestDox('k = 0 et flux vide')]
    public function test_vides(): void
    {
        $this->assertSame([], TopCameras::top(['a' => 1], 0));
        $this->assertSame([], TopCameras::top([], 5));
    }

    #[TestDox('k négatif refusé')]
    public function test_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        TopCameras::top(['a' => 1], -1);
    }

    #[TestDox('Égalités à la frontière du classement : le nom départage')]
    public function test_frontiere(): void
    {
        $counts = ['zeta' => 10, 'alpha' => 10, 'mu' => 10, 'top' => 50, 'beta' => 10];
        $this->assertSame(['top', 'alpha', 'beta'], TopCameras::top($counts, 3));
        $counts = ['beta' => 10, 'top' => 50, 'mu' => 10, 'alpha' => 10, 'zeta' => 10];
        $this->assertSame(['top', 'alpha', 'beta'], TopCameras::top($counts, 3));
    }

    #[TestDox('Les noms numériques restent des noms')]
    public function test_noms_numeriques(): void
    {
        $this->assertSame(['42', '7'], TopCameras::top(['7' => 5, '42' => 9, '100' => 1], 2));
    }

    /** Un flux de caméras, généré à la demande. */
    private static function stream(int $n): Generator
    {
        for ($i = 0; $i < $n; $i++) {
            yield sprintf('cam-%06d', $i) => ($i * 7919) % 100_003;
        }
    }

    #[TestDox('200 000 caméras : le bon classement, en mémoire constante et en moins de 2 secondes')]
    public function test_flux(): void
    {
        $expected = [];
        foreach (self::stream(200_000) as $name => $count) {
            if ($count >= 99_994) {
                $expected[] = [$count, $name];
            }
        }
        usort($expected, fn ($a, $b) => ($b[0] <=> $a[0]) ?: strcmp($a[1], $b[1]));
        $expected = array_slice(array_column($expected, 1), 0, 10);

        $start = microtime(true);
        memory_reset_peak_usage();
        $before = memory_get_usage();
        $top = TopCameras::top(self::stream(200_000), 10);
        $this->assertLessThan(500_000, memory_get_peak_usage() - $before, 'La mémoire dépend du flux');
        $this->assertLessThan(2.0, microtime(true) - $start);
        $this->assertSame($expected, $top);
    }
}
