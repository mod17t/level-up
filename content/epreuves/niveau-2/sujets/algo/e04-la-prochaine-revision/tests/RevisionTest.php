<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RevisionTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(30_000, Revision::prochaine(29_999, 15_000));
        $this->assertSame(45_000, Revision::prochaine(30_000, 15_000));
        $this->assertSame(4, Revision::joursAvant(29_000, 300, 15_000));
    }
}
