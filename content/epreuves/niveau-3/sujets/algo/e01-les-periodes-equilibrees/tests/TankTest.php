<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TankTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(2, Tank::balancedPeriods([3, -3, 3]));
        $this->assertSame(3, Tank::balancedPeriods([0, 0]));
        $this->assertSame(0, Tank::balancedPeriods([5, 2]));
    }
}
