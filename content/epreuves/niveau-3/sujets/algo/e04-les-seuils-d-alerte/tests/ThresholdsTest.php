<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ThresholdsTest extends TestCase
{
    #[TestDox('L\'exemple')]
    public function test_exemple(): void
    {
        $this->assertSame([[2, 70], [0, 0], [4, 100]], Thresholds::preview([30, 10, 20, 40], [25, 50, 10]));
    }
}
