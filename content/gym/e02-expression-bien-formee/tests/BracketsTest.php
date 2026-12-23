<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BracketsTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertTrue(Brackets::isValid('(zone[2] && {nuit || week-end})'));
        $this->assertFalse(Brackets::isValid('(zone[2)]'));
        $this->assertFalse(Brackets::isValid('((nuit)'));
    }
}
