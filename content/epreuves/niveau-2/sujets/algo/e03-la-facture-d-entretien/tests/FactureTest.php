<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FactureTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(4014, Facture::totalTtc([1000, 2345], 20));
        $this->assertSame(1000, Facture::htDepuisTtc(1200, 20));
        $this->assertSame(833, Facture::htDepuisTtc(1000, 20));
    }
}
