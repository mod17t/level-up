<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SafetyTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(3, Safety::longestStreak(10, [4, 8]));
        $this->assertSame(5, Safety::longestStreak(5, []));
    }
}
