<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BisectTest extends TestCase
{
    #[TestDox('Le premier commit qui échoue')]
    public function test_premier(): void
    {
        $this->assertSame(7, Bisect::firstFailing(10, fn (int $k) => $k >= 7));
    }

    #[TestDox('Aucun commit n\'échoue')]
    public function test_aucun(): void
    {
        $this->assertNull(Bisect::firstFailing(10, fn (int $k) => false));
    }

    #[TestDox('300 commits : 9 appels au plus')]
    public function test_budget(): void
    {
        $calls = 0;
        $found = Bisect::firstFailing(300, function (int $k) use (&$calls) {
            $calls++;
            return $k >= 213;
        });
        $this->assertSame(213, $found);
        $this->assertLessThanOrEqual(9, $calls);
    }

    #[TestDox('Réduire une liste : il ne reste que les deux lignes fautives')]
    public function test_minimize(): void
    {
        $lines = range(1, 20);
        $fails = fn (array $l) => in_array(4, $l, true) && in_array(17, $l, true);
        $this->assertSame([4, 17], Bisect::minimize($lines, $fails));
    }
}
