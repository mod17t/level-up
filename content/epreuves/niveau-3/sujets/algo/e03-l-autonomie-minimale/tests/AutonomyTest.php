<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AutonomyTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(50, Autonomy::minimum([40, 10, 30, 20, 50], 2));
        $this->assertSame(80, Autonomy::minimum([40, 10, 30], 0));
    }
}
