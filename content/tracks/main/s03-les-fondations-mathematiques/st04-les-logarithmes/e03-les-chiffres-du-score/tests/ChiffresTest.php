<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ChiffresTest extends TestCase
{
    #[TestDox('4 096 a 4 chiffres')]
    public function test_decimaux(): void
    {
        $this->assertSame(4, Chiffres::decimaux(4096), '4 096 est compris entre 1 000 et 9 999.');
    }

    #[TestDox('5 s’écrit avec 3 bits')]
    public function test_bits(): void
    {
        $this->assertSame(3, Chiffres::bits(5), '5 s’écrit 101 en binaire.');
    }

    #[TestDox('0 s’écrit avec un chiffre')]
    public function test_zero(): void
    {
        $this->assertSame(1, Chiffres::decimaux(0), 'Zéro s’affiche avec un chiffre.');
    }
}
