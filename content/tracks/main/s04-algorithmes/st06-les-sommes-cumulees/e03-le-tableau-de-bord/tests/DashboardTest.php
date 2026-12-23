<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class DashboardTest extends TestCase
{
    #[TestDox('Les exemples du ticket')]
    public function test_exemples(): void
    {
        $d = new Dashboard([3, 0, 5, 2, 4]);
        $this->assertSame(7, $d->between(1, 3));
        $this->assertSame(3, $d->between(-10, 0));
        $this->assertSame(0, $d->between(3, 1));
        $this->assertSame(2, $d->busiestWindow(2));
    }

    #[TestDox('Toute la journée')]
    public function test_toute_la_journee(): void
    {
        $d = new Dashboard([3, 0, 5, 2, 4]);
        $this->assertSame(14, $d->between(0, 4));
        $this->assertSame(0, $d->busiestWindow(5));
    }
}
