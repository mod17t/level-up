<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PassagesTest extends TestCase
{
    #[TestDox('Les exemples du ticket')]
    public function test_exemples(): void
    {
        $this->assertSame(4, Passages::countRanges([2, -1, 1, 2], 2));
        $this->assertSame(3, Passages::countRanges([0, 0], 0));
    }

    #[TestDox('Aucune minute')]
    public function test_aucune_minute(): void
    {
        $this->assertSame(0, Passages::countRanges([], 0));
    }
}
