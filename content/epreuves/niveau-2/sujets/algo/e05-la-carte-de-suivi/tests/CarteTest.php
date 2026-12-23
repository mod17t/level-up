<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CarteTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(64, Carte::tuiles(3));
        $this->assertSame(3, Carte::zoomMinimal(40_000, 5_000));
        $this->assertSame(4, Carte::zoomMinimal(40_001, 5_000));
        $this->assertSame(0, Carte::zoomMinimal(100, 300));
    }
}
