<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ReconnexionTest extends TestCase
{
    #[TestDox('Les exemples')]
    public function test_exemples(): void
    {
        $this->assertSame(32, Reconnexion::attente(2, 60, 5));
        $this->assertSame(60, Reconnexion::attente(2, 60, 6));
        $this->assertSame(62, Reconnexion::attenteTotale(2, 60, 5));
        $this->assertSame(182, Reconnexion::attenteTotale(2, 60, 7));
    }
}
