<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PairTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame([0, 3], Pair::find([450, 1270, 380, 890], 1340));
        $this->assertSame([0, 1], Pair::find([500, 500], 1000));
        $this->assertNull(Pair::find([500], 1000));
    }
}
