<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PriceTest extends TestCase
{
    #[TestDox('3 billets à 15,00 € coûtent 45,00 €')]
    public function test_multiply(): void
    {
        $this->assertSame(4500, Price::fromCents(1500)->multiply(3)->cents);
    }

    #[TestDox('Une remise de 30 % sur 15,00 € donne 10,50 €')]
    public function test_discount(): void
    {
        $this->assertSame(1050, Price::fromCents(1500)->withDiscount(30)->cents);
    }

    #[TestDox('1250 centimes s\'affichent « 12,50 € »')]
    public function test_format(): void
    {
        $this->assertSame('12,50 €', Price::fromCents(1250)->format());
    }
}
