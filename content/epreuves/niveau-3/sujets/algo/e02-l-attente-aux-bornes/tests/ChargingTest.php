<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ChargingTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(5, Charging::totalWait([[0, 30], [5, 10], [10, 20]], 2));
        $this->assertSame(30, Charging::totalWait([[0, 30], [0, 10]], 1));
    }
}
