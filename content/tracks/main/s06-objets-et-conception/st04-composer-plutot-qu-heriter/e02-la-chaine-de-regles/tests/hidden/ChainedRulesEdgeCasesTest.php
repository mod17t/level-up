<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ChainedRulesEdgeCasesTest extends TestCase
{
    #[TestDox('L\'ordre inverse donne un autre résultat : −5 € puis −10 % donne 9,00 €')]
    public function test_ordre_inverse(): void
    {
        $chain = new ChainedRules(new FixedDiscount(500), new PercentDiscount(10));
        $this->assertSame(900, $chain->apply(Price::fromCents(1500))->cents);
    }

    #[TestDox('Sans règle, le prix ne change pas')]
    public function test_vide(): void
    {
        $this->assertSame(1500, (new ChainedRules())->apply(Price::fromCents(1500))->cents);
    }

    #[TestDox('Une chaîne peut contenir une autre chaîne')]
    public function test_imbrication(): void
    {
        $inner = new ChainedRules(new PercentDiscount(50), new FixedDiscount(100));
        $outer = new ChainedRules(new FixedDiscount(200), $inner, new PercentDiscount(10));
        // 2000 − 200 = 1800 ; −50 % = 900 ; −100 = 800 ; −10 % = 720
        $this->assertSame(720, $outer->apply(Price::fromCents(2000))->cents);
    }

    #[TestDox('Le prix de départ n\'est pas modifié')]
    public function test_immuable(): void
    {
        $base = Price::fromCents(1500);
        (new ChainedRules(new PercentDiscount(50)))->apply($base);
        $this->assertSame(1500, $base->cents);
    }
}
