<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TourTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(3, Tour::longest([40, 10, 30, 80, 20, 20, 50], 100));
        $this->assertSame(0, Tour::longest([120, 150], 100));
    }
}
