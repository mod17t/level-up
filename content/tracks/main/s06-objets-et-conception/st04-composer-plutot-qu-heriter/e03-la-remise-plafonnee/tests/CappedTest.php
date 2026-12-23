<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CappedTest extends TestCase
{
    #[TestDox('25 % sur 100,00 € : remise de 25 €, sous le plafond de 40 €')]
    public function test_sous_le_plafond(): void
    {
        $this->assertSame(7500, (new Capped(new PercentDiscount(25), 4000))->apply(Price::fromCents(10000))->cents);
    }

    #[TestDox('25 % sur 300,00 € : la remise est ramenée à 40 €')]
    public function test_plafonnee(): void
    {
        $this->assertSame(26000, (new Capped(new PercentDiscount(25), 4000))->apply(Price::fromCents(30000))->cents);
    }

    #[TestDox('Capped est une PricingRule')]
    public function test_contrat(): void
    {
        $this->assertInstanceOf(PricingRule::class, new Capped(new NoDiscount(), 0));
    }
}
