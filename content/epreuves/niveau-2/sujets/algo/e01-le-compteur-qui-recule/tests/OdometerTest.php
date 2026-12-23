<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class OdometerTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(3, Odometer::firstDecrease([1200, 1350, 1350, 1290, 1400]));
        $this->assertSame(-1, Odometer::firstDecrease([10, 20, 30]));
    }
}
