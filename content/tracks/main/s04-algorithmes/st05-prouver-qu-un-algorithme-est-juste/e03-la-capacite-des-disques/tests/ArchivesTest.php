<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ArchivesTest extends TestCase
{
    #[TestDox('Les exemples du ticket')]
    public function test_exemples(): void
    {
        $sizes = [300, 200, 400, 100, 500];
        $this->assertSame(900, Archives::minCapacity($sizes, 2));
        $this->assertSame(500, Archives::minCapacity($sizes, 5));
        $this->assertSame(1500, Archives::minCapacity($sizes, 1));
    }

    #[TestDox('Aucun segment : capacité 0')]
    public function test_aucun_segment(): void
    {
        $this->assertSame(0, Archives::minCapacity([], 3));
    }
}
