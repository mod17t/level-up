<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PricingRulesTest extends TestCase
{
    #[TestDox('PercentDiscount(30) sur 15,00 € donne 10,50 €')]
    public function test_percent(): void
    {
        $this->assertSame(1050, (new PercentDiscount(30))->apply(Price::fromCents(1500))->cents);
    }

    #[TestDox('FixedDiscount(500) sur 15,00 € donne 10,00 €')]
    public function test_fixed(): void
    {
        $this->assertSame(1000, (new FixedDiscount(500))->apply(Price::fromCents(1500))->cents);
    }

    #[TestDox('Les deux règles respectent le contrat PricingRule')]
    public function test_contrat(): void
    {
        $this->assertInstanceOf(PricingRule::class, new PercentDiscount(10));
        $this->assertInstanceOf(PricingRule::class, new FixedDiscount(100));
    }
}
