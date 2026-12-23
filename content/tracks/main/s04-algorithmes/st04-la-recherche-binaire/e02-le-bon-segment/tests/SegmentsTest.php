<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SegmentsTest extends TestCase
{
    #[TestDox("Les exemples du ticket")]
    public function test_exemples(): void
    {
        $starts = [0, 600, 1500, 2100];
        $this->assertSame(1, Segments::find($starts, 700));
        $this->assertSame(2, Segments::find($starts, 1500));
        $this->assertSame(3, Segments::find($starts, 9000));
    }
}
