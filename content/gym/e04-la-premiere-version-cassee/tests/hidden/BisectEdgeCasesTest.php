<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BisectEdgeCasesTest extends TestCase
{
    #[TestDox('Toutes cassées, une seule version, aucune version')]
    public function test_bornes(): void
    {
        $this->assertSame(0, Bisect::firstBroken(10, fn (int $v) => true), 'Si toutes sont cassées, la première est la version 0.');
        $this->assertSame(0, Bisect::firstBroken(1, fn (int $v) => true), 'Une seule version, cassée.');
        $this->assertSame(-1, Bisect::firstBroken(0, fn (int $v) => true), 'Sans version, la réponse est -1.');
        $this->assertSame(9, Bisect::firstBroken(10, fn (int $v) => $v >= 9), 'Seule la dernière version est cassée.');
    }

    #[TestDox('Au plus 21 tests pour un million de versions')]
    public function test_nombre_de_tests(): void
    {
        foreach ([0, 1, 499_999, 777_777, 999_999] as $broken) {
            $tests = 0;
            $found = Bisect::firstBroken(1_000_000, function (int $v) use ($broken, &$tests): bool {
                $tests++;
                return $v >= $broken;
            });
            $this->assertSame($broken, $found, 'La version trouvée est fausse.');
            $this->assertLessThanOrEqual(21, $tests, sprintf('%d tests sur le banc : vingt minutes chacun, c\'est trop.', $tests));
        }
    }
}
