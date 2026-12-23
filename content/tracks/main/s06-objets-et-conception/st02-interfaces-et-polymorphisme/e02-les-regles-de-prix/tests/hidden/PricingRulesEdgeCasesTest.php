<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PricingRulesEdgeCasesTest extends TestCase
{
    #[TestDox('Un pourcentage au-dessus de 100 est refusé dès la construction')]
    public function test_pourcentage_trop_grand(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new PercentDiscount(120);
    }

    #[TestDox('Un pourcentage négatif est refusé dès la construction')]
    public function test_pourcentage_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new PercentDiscount(-10);
    }

    #[TestDox('Un montant de remise négatif est refusé dès la construction')]
    public function test_montant_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new FixedDiscount(-1);
    }

    #[TestDox('Une remise fixe plus grande que le prix rend le billet gratuit, sans prix négatif')]
    public function test_remise_superieure(): void
    {
        $this->assertSame(0, (new FixedDiscount(2000))->apply(Price::fromCents(1500))->cents);
    }

    #[TestDox('Les règles ne modifient pas le prix reçu')]
    public function test_immuable(): void
    {
        $price = Price::fromCents(1500);
        (new PercentDiscount(50))->apply($price);
        (new FixedDiscount(300))->apply($price);
        $this->assertSame(1500, $price->cents);
    }

    #[TestDox('Les bornes 0 et 100 % sont acceptées')]
    public function test_bornes(): void
    {
        $this->assertSame(1500, (new PercentDiscount(0))->apply(Price::fromCents(1500))->cents);
        $this->assertSame(0, (new PercentDiscount(100))->apply(Price::fromCents(1500))->cents);
    }
}
