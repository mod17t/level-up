<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BisectTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(7, Bisect::firstBroken(10, fn (int $v) => $v >= 7));
        $this->assertSame(-1, Bisect::firstBroken(10, fn (int $v) => false));
    }
}
