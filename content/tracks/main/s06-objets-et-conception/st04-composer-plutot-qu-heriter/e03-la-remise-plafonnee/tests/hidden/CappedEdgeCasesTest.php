<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CappedEdgeCasesTest extends TestCase
{
    #[TestDox('Un plafond négatif est refusé dès la construction')]
    public function test_plafond_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new Capped(new NoDiscount(), -100);
    }

    #[TestDox('Une remise exactement égale au plafond est accordée')]
    public function test_egal_au_plafond(): void
    {
        $this->assertSame(12000, (new Capped(new PercentDiscount(25), 4000))->apply(Price::fromCents(16000))->cents);
    }

    #[TestDox('Plafonner une chaîne de règles')]
    public function test_chaine(): void
    {
        $chain = new ChainedRules(new PercentDiscount(30), new FixedDiscount(1000));
        // 10000 → 7000 → 6000 : 40 € de remise, plafonnée à 25 €
        $this->assertSame(7500, (new Capped($chain, 2500))->apply(Price::fromCents(10000))->cents);
    }

    #[TestDox('Un plafond de 0 annule toute remise')]
    public function test_plafond_nul(): void
    {
        $this->assertSame(10000, (new Capped(new PercentDiscount(50), 0))->apply(Price::fromCents(10000))->cents);
    }

    #[TestDox('Sans remise, le prix ne change pas')]
    public function test_sans_remise(): void
    {
        $this->assertSame(10000, (new Capped(new NoDiscount(), 500))->apply(Price::fromCents(10000))->cents);
    }

    #[TestDox('Deux plafonds imbriqués : le plus petit l\'emporte')]
    public function test_imbrique(): void
    {
        $rule = new Capped(new Capped(new PercentDiscount(50), 3000), 4000);
        $this->assertSame(7000, $rule->apply(Price::fromCents(10000))->cents);
    }
}
