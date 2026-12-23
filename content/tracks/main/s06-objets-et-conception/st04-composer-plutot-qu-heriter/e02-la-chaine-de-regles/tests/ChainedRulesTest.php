<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ChainedRulesTest extends TestCase
{
    #[TestDox('−10 % puis −5 € sur 15,00 € donne 8,50 €')]
    public function test_ordre(): void
    {
        $chain = new ChainedRules(new PercentDiscount(10), new FixedDiscount(500));
        $this->assertSame(850, $chain->apply(Price::fromCents(1500))->cents);
    }

    #[TestDox('Une chaîne est une PricingRule')]
    public function test_contrat(): void
    {
        $this->assertInstanceOf(PricingRule::class, new ChainedRules());
    }
}
